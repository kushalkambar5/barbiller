// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'shop_product_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class ShopProductModelAdapter extends TypeAdapter<ShopProductModel> {
  @override
  final int typeId = 0;

  @override
  ShopProductModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return ShopProductModel(
      id: fields[0] as String,
      shopId: fields[1] as String,
      globalProductId: fields[2] as String?,
      barcode: fields[3] as String,
      name: fields[4] as String,
      sellingPrice: fields[5] as double,
      purchasePrice: fields[6] as double?,
      taxRate: fields[7] as double,
      stockQuantity: fields[8] as int,
      minStockAlert: fields[9] as int?,
      unit: fields[10] as String,
      category: fields[11] as String?,
      imageUrl: fields[12] as String?,
      isActive: fields[13] as bool,
      createdAt: fields[14] as String,
      updatedAt: fields[15] as String,
    );
  }

  @override
  void write(BinaryWriter writer, ShopProductModel obj) {
    writer
      ..writeByte(16)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.shopId)
      ..writeByte(2)
      ..write(obj.globalProductId)
      ..writeByte(3)
      ..write(obj.barcode)
      ..writeByte(4)
      ..write(obj.name)
      ..writeByte(5)
      ..write(obj.sellingPrice)
      ..writeByte(6)
      ..write(obj.purchasePrice)
      ..writeByte(7)
      ..write(obj.taxRate)
      ..writeByte(8)
      ..write(obj.stockQuantity)
      ..writeByte(9)
      ..write(obj.minStockAlert)
      ..writeByte(10)
      ..write(obj.unit)
      ..writeByte(11)
      ..write(obj.category)
      ..writeByte(12)
      ..write(obj.imageUrl)
      ..writeByte(13)
      ..write(obj.isActive)
      ..writeByte(14)
      ..write(obj.createdAt)
      ..writeByte(15)
      ..write(obj.updatedAt);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ShopProductModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
