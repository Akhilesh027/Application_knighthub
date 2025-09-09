// data/sampleData.js
export const sampleRooms = [
  {
    id: 1,
    name: "Weekend Getaway",
    size: 3,
    status: "locked",
    progress: 33,
    orders: 1,
    ordersNeeded: 3,
    value: 149.99,
    endDate: new Date(Date.now() + 48 * 60 * 60 * 1000), // 2 days from now
    products: [
      { id: 1, name: "Luxury Spa Package", price: 149.99, sold: 1, total: 10 },
      { id: 2, name: "Gourmet Dinner", price: 89.99, sold: 0, total: 10 }
    ],
    activity: [
      { user: "Sarah M.", product: "Luxury Spa Package", time: "2 hours ago" },
    ],
    referralLink: "https://example.com/join/room1"
  },
  {
    id: 2,
    name: "Family Vacation",
    size: 4,
    status: "active",
    progress: 75,
    orders: 3,
    ordersNeeded: 4,
    value: 449.97,
    endDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
    products: [
      { id: 3, name: "Family Suite", price: 149.99, sold: 3, total: 5 },
      { id: 4, name: "Kids Activity Pack", price: 29.99, sold: 2, total: 10 }
    ],
    activity: [
      { user: "John D.", product: "Family Suite", time: "5 hours ago" },
      { user: "Lisa R.", product: "Kids Activity Pack", time: "3 hours ago" },
      { user: "Mike T.", product: "Family Suite", time: "1 hour ago" },
    ],
    referralLink: "https://example.com/join/room2"
  },
  {
    id: 3,
    name: "VIP Luxury Experience",
    size: 5,
    status: "unlocked",
    progress: 100,
    orders: 5,
    ordersNeeded: 5,
    value: 1249.95,
    endDate: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
    products: [
      { id: 5, name: "VIP Suite", price: 199.99, sold: 5, total: 5 },
      { id: 6, name: "Champagne Service", price: 49.99, sold: 3, total: 10 }
    ],
    activity: [
      { user: "Emma L.", product: "VIP Suite", time: "8 hours ago" },
      { user: "David K.", product: "VIP Suite", time: "7 hours ago" },
      { user: "Olivia P.", product: "Champagne Service", time: "6 hours ago" },
      { user: "James W.", product: "VIP Suite", time: "5 hours ago" },
      { user: "Sophia B.", product: "VIP Suite", time: "4 hours ago" },
    ],
    referralLink: "https://example.com/join/room3"
  }
];

export const sampleProducts = [
  { id: 1, name: "Luxury Spa Package", price: 149.99, category: "Spa" },
  { id: 2, name: "Gourmet Dinner", price: 89.99, category: "Dining" },
  { id: 3, name: "Family Suite", price: 149.99, category: "Accommodation" },
  { id: 4, name: "Kids Activity Pack", price: 29.99, category: "Activities" },
  { id: 5, name: "VIP Suite", price: 199.99, category: "Accommodation" },
  { id: 6, name: "Champagne Service", price: 49.99, category: "Dining" }
];