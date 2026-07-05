// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'shop_model.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class ShopModelAdapter extends TypeAdapter<ShopModel> {
  @override
  final int typeId = 1;

  @override
  ShopModel read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return ShopModel(
      id: fields[0] as String,
      ownerId: fields[1] as String,
      name: fields[2] as String,
      gstNumber: fields[3] as String?,
      addressLine1: fields[4] as String,
      addressLine2: fields[5] as String?,
      city: fields[6] as String,
      state: fields[7] as String,
      pincode: fields[8] as String,
      phone: fields[9] as String,
      email: fields[10] as String?,
      logoUrl: fields[11] as String?,
      currency: fields[12] as String,
      taxType: fields[13] as String,
      defaultTaxRate: fields[14] as double,
      invoiceTemplate: fields[15] as String,
      invoicePrefix: fields[16] as String?,
      invoiceCounter: fields[17] as int,
      footerText: fields[18] as String?,
    );
  }

  @override
  void write(BinaryWriter writer, ShopModel obj) {
    writer
      ..writeByte(19)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.ownerId)
      ..writeByte(2)
      ..write(obj.name)
      ..writeByte(3)
      ..write(obj.gstNumber)
      ..writeByte(4)
      ..write(obj.addressLine1)
      ..writeByte(5)
      ..write(obj.addressLine2)
      ..writeByte(6)
      ..write(obj.city)
      ..writeByte(7)
      ..write(obj.state)
      ..writeByte(8)
      ..write(obj.pincode)
      ..writeByte(9)
      ..write(obj.phone)
      ..writeByte(10)
      ..write(obj.email)
      ..writeByte(11)
      ..write(obj.logoUrl)
      ..writeByte(12)
      ..write(obj.currency)
      ..writeByte(13)
      ..write(obj.taxType)
      ..writeByte(14)
      ..write(obj.defaultTaxRate)
      ..writeByte(15)
      ..write(obj.invoiceTemplate)
      ..writeByte(16)
      ..write(obj.invoicePrefix)
      ..writeByte(17)
      ..write(obj.invoiceCounter)
      ..writeByte(18)
      ..write(obj.footerText);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is ShopModelAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
