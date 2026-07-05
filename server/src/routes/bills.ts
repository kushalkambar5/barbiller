import { Hono } from "hono";
import { db } from "../db";
import { bills, billItems, shops } from "../db/schema";
import { eq, and, desc } from "drizzle-orm";
import { authMiddleware } from "../middleware/auth";
import { rbacMiddleware } from "../middleware/rbac";

type Env = {
  Variables: {
    userId: string;
    dbUser: any;
  };
};

const app = new Hono<Env>();

// POST /shops/:shopId/bills — Create single bill
app.post(
  "/shops/:shopId/bills",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "worker"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const dbUser = c.get("dbUser") as any;
    const body = await c.req.json();

    try {
      // 1. Check if localId already synced (dedup)
      const existing = await db
        .select()
        .from(bills)
        .where(and(eq(bills.shopId, shopId), eq(bills.localId, body.localId)))
        .limit(1);

      if (existing.length > 0) {
        return c.json(existing[0], 200); // Already synced
      }

      // 2. Insert Bill inside transaction
      const result = await db.transaction(async (tx) => {
        const newBill = await tx
          .insert(bills)
          .values({
            shopId,
            billNumber: body.billNumber,
            createdBy: dbUser.id,
            subtotal: body.subtotal,
            taxAmount: body.taxAmount,
            discountAmount: body.discountAmount || "0.00",
            totalAmount: body.totalAmount,
            notes: body.notes,
            templateUsed: body.templateUsed || "normal",
            outputType: body.outputType || "printed",
            localId: body.localId,
          })
          .returning();

        const bill = newBill[0];

        // 3. Insert items
        if (body.items && body.items.length > 0) {
          const itemsData = body.items.map((item: any) => ({
            billId: bill.id,
            productId: item.productId,
            productName: item.productName,
            barcode: item.barcode,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            taxRate: item.taxRate,
            taxAmount: item.taxAmount,
            discount: item.discount || "0.00",
            total: item.total,
          }));
          await tx.insert(billItems).values(itemsData);
        }

        // 4. Update invoice counter in shop
        const shopDetails = await tx
          .select()
          .from(shops)
          .where(eq(shops.id, shopId))
          .limit(1);
        if (shopDetails.length > 0) {
          await tx
            .update(shops)
            .set({ invoiceCounter: shopDetails[0].invoiceCounter + 1 })
            .where(eq(shops.id, shopId));
        }

        return bill;
      });

      return c.json(result, 201);
    } catch (err) {
      return c.json({ error: `Failed to create bill: ${err}` }, 500);
    }
  }
);

// POST /shops/:shopId/bills/batch — Batch Sync offline bills
app.post(
  "/shops/:shopId/bills/batch",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "worker"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const dbUser = c.get("dbUser") as any;
    const body = await c.req.json(); // Array of bills

    if (!Array.isArray(body)) {
      return c.json({ error: "Invalid batch body: Must be an array" }, 400);
    }

    const syncedLocalIds: string[] = [];

    try {
      await db.transaction(async (tx) => {
        for (const billData of body) {
          // Check dedup
          const existing = await tx
            .select()
            .from(bills)
            .where(
              and(eq(bills.shopId, shopId), eq(bills.localId, billData.localId))
            )
            .limit(1);

          if (existing.length > 0) {
            syncedLocalIds.push(billData.localId);
            continue;
          }

          const newBill = await tx
            .insert(bills)
            .values({
              shopId,
              billNumber: billData.billNumber,
              createdBy: dbUser.id,
              subtotal: billData.subtotal,
              taxAmount: billData.taxAmount,
              discountAmount: billData.discountAmount || "0.00",
              totalAmount: billData.totalAmount,
              notes: billData.notes,
              templateUsed: billData.templateUsed || "normal",
              outputType: billData.outputType || "printed",
              localId: billData.localId,
              createdAt: billData.createdAt ? new Date(billData.createdAt) : new Date(),
            })
            .returning();

          const bill = newBill[0];

          if (billData.items && billData.items.length > 0) {
            const itemsData = billData.items.map((item: any) => ({
              billId: bill.id,
              productId: item.productId,
              productName: item.productName,
              barcode: item.barcode,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              taxRate: item.taxRate,
              taxAmount: item.taxAmount,
              discount: item.discount || "0.00",
              total: item.total,
            }));
            await tx.insert(billItems).values(itemsData);
          }

          syncedLocalIds.push(billData.localId);
        }

        // Update invoice counter to max index
        const shopDetails = await tx
          .select()
          .from(shops)
          .where(eq(shops.id, shopId))
          .limit(1);
        if (shopDetails.length > 0) {
          await tx
            .update(shops)
            .set({
              invoiceCounter: shopDetails[0].invoiceCounter + body.length,
            })
            .where(eq(shops.id, shopId));
        }
      });

      return c.json({ synced: syncedLocalIds });
    } catch (err) {
      return c.json({ error: `Batch sync failed: ${err}` }, 500);
    }
  }
);

// GET /shops/:shopId/bills — List bills
app.get(
  "/shops/:shopId/bills",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    try {
      const list = await db
        .select()
        .from(bills)
        .where(eq(bills.shopId, shopId))
        .orderBy(desc(bills.createdAt));
      return c.json(list);
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

// GET /shops/:shopId/bills/:id — Get bill details (including items)
app.get(
  "/shops/:shopId/bills/:id",
  authMiddleware,
  rbacMiddleware(["owner", "manager", "accountant"]),
  async (c) => {
    const shopId = c.req.param("shopId") as string;
    const id = c.req.param("id") as string;

    try {
      const billList = await db
        .select()
        .from(bills)
        .where(and(eq(bills.id, id), eq(bills.shopId, shopId)))
        .limit(1);

      if (billList.length === 0) {
        return c.json({ error: "Bill not found" }, 404);
      }

      const itemsList = await db
        .select()
        .from(billItems)
        .where(eq(billItems.billId, id));

      return c.json({
        ...billList[0],
        items: itemsList,
      });
    } catch (err) {
      return c.json({ error: `${err}` }, 500);
    }
  }
);

export default app;
