namespace invoicing;

entity InvoiceHeader {
    key InvoiceNo : String;
    InvoiceDate   : Date;
    CustomerID    : String;
    BillTo        : String;
    ShipTo        : String;
    Type          : String;

    Phone         : String;
    Email         : String;
    GSTIN         : String;
    PAN           : String;

    Items : Composition of many InvoiceItems
        on Items.InvoiceNo = InvoiceNo;
}

entity InvoiceItems {
    key ItemID     : Integer;
    InvoiceNo      : String;
    MaterialNo     : String;
    Quantity       : Integer;
    UnitPrice      : Decimal(10,2);
    Discount       : Decimal(10,2);
    Tax            : Decimal(10,2);
    Amount         : Decimal(10,2);
}
