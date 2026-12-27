export const desks = {
  seller: [
    "Seller",
    "Today",
    "Products",
    "Add",
    "Edit",
    "Orders",
    "Returns",
    "Apply",
  ],
  warehouse: ["Warehouse Staff", "Queue", "Pack", "Stock", "Inspect"],
  rider: ["Delivery Agent", "Stops", "Delivery", "Failed", "Pickups"],
  admin: [
    "Administrator",
    "Today",
    "Sales",
    "Stock",
    "Users",
    "Approvals",
    "Orders",
    "Refunds",
    "Groups",
  ],
};
export type Desk = keyof typeof desks;
