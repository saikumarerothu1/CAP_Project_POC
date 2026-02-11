using invoicing from '../db/schema';

service InvoiceService {
    entity InvoiceHeader as projection on invoicing.InvoiceHeader;
    entity InvoiceItems  as projection on invoicing.InvoiceItems;
}
