import type { Booking } from "@/lib/types/bookings";
import type { Category, CateringPackage, FoodCategory, MenuItem } from "@/lib/types/packages";
import type { DemoUser } from "@/lib/types/users";
import type { Payment } from "@/lib/types/payments";

const img = (id: string, w = 1200) => `https://images.unsplash.com/${id}?q=80&w=${w}&auto=format&fit=crop`;

export const IMAGES = {
  hero: img("photo-1555244162-803834f70033", 1400),
  heroSmall: img("photo-1551024506-0bccd828d307", 800),
  banquet: img("photo-1511795409834-ef04bbd61622", 1400),
  chef: img("photo-1600565193348-f74bd3c7ccdf", 1000),
  table: img("photo-1414235077428-338989a2e8c0", 1200),
  emptyPlate: img("photo-1546833999-b9f581a1996d", 1200),
};

export const categories: Category[] = [
  { id: "cat-wedding", name: "Wedding", slug: "wedding", description: "Grand celebrations with royal menus and full service.", image: img("photo-1519225421980-715cb0215aed"), packageCount: 42 },
  { id: "cat-corporate", name: "Corporate", slug: "corporate", description: "Meetings, conferences and office lunches, on time.", image: img("photo-1540575467063-178a50c2df87"), packageCount: 31 },
  { id: "cat-birthday", name: "Birthday", slug: "birthday", description: "Joyful tables, cakes and crowd-pleasing menus.", image: img("photo-1530103862676-de8c9debad1d"), packageCount: 28 },
  { id: "cat-outdoor", name: "Outdoor", slug: "outdoor", description: "Garden parties, picnics and live grill counters.", image: img("photo-1464366400600-7168b8af9bc3"), packageCount: 19 },
  { id: "cat-family", name: "Family", slug: "family", description: "Homely Bengali favourites served family-style.", image: img("photo-1606787366850-de6330128bfc"), packageCount: 24 },
];

const menu = (main: [string, string][], extra: Partial<Record<FoodCategory, [string, string][]>> = {}): MenuItem[] => {
  const base: Record<FoodCategory, [string, string][]> = {
    Appetizer: [["Jali Kebab", "Charcoal-grilled minced beef kebab with net pattern"], ["Chicken Shashlik", "Smoky chicken, capsicum and onion skewers"]],
    "Main Course": main,
    Dessert: [["Firni", "Chilled rice pudding in earthen bowl with pistachio"], ["Sweet Yoghurt", "Traditional mishti doi"]],
    Beverage: [["Borhani", "Spiced yoghurt drink with mint and black pepper"], ["Welcome Drink", "Seasonal fruit welcome drink"]],
  };
  (Object.keys(extra) as FoodCategory[]).forEach((k) => { if (extra[k]) base[k] = extra[k]!; });
  return (Object.entries(base) as [FoodCategory, [string, string][]][]).flatMap(([foodCategory, items]) =>
    items.map(([name, description]) => ({ name, description, foodCategory })));
};

type PkgSeed = [string, string, string, number, number, string, string, string, number, number, boolean];
const seeds: PkgSeed[] = [
  ["royal-wedding-feast", "Royal Wedding Feast", "Wedding", 650, 100, "photo-1589302168068-964664d93dc0", "Rafiqul Islam", "Dhaka Royal Catering", 4.9, 128, true],
  ["grand-wedding-buffet", "Grand Wedding Buffet", "Wedding", 850, 200, "photo-1511795409834-ef04bbd61622", "Sharmin Sultana", "Grand Banquet House", 4.8, 96, true],
  ["classic-walima-menu", "Classic Walima Menu", "Wedding", 550, 100, "photo-1631515243349-e0cb75fb8d3a", "Nasrin Akter", "Bengal Heritage Catering", 4.7, 74, false],
  ["premium-reception-dinner", "Premium Reception Dinner", "Wedding", 1100, 150, "photo-1414235077428-338989a2e8c0", "Tanvir Ahmed", "Sultan's Table", 5.0, 61, false],
  ["corporate-lunch-classic", "Corporate Lunch Classic", "Corporate", 550, 50, "photo-1555939594-58d7cb561ad1", "Tanvir Ahmed", "Sultan's Table", 4.8, 86, true],
  ["office-lunch-express", "Office Lunch Express", "Corporate", 380, 30, "photo-1540189549336-e6e99c629fe0", "Nasrin Akter", "Bengal Heritage Catering", 4.6, 112, false],
  ["conference-banquet", "Conference Banquet", "Corporate", 750, 100, "photo-1540575467063-178a50c2df87", "Rafiqul Islam", "Dhaka Royal Catering", 4.9, 58, false],
  ["sweet-celebration-menu", "Sweet Celebration Menu", "Birthday", 450, 50, "photo-1464349095431-e9a21285b5f3", "Nasrin Akter", "Bengal Heritage Catering", 4.9, 74, true],
  ["birthday-celebration-table", "Birthday Celebration Table", "Birthday", 500, 50, "photo-1530103862676-de8c9debad1d", "Sharmin Sultana", "Grand Banquet House", 4.8, 69, false],
  ["kids-party-platter", "Kids Party Platter", "Birthday", 350, 30, "photo-1565299624946-b28f40a0ae38", "Sharmin Sultana", "Grand Banquet House", 4.7, 83, false],
  ["outdoor-bbq-grill", "Outdoor BBQ & Grill", "Outdoor", 700, 80, "photo-1555939594-58d7cb561ad1", "Tanvir Ahmed", "Sultan's Table", 4.8, 57, true],
  ["garden-party-feast", "Garden Party Feast", "Outdoor", 600, 60, "photo-1464366400600-7168b8af9bc3", "Rafiqul Islam", "Dhaka Royal Catering", 4.7, 44, false],
  ["picnic-basket-menu", "Picnic Basket Menu", "Outdoor", 420, 40, "photo-1476224203421-9ac39bcb3327", "Nasrin Akter", "Bengal Heritage Catering", 4.6, 39, false],
  ["family-feast-classic", "Family Feast Classic", "Family", 500, 30, "photo-1606491956689-2ea866880c84", "Nasrin Akter", "Bengal Heritage Catering", 4.9, 91, true],
  ["bengali-heritage-thali", "Bengali Heritage Thali", "Family", 400, 20, "photo-1585937421612-70a008356fbe", "Sharmin Sultana", "Grand Banquet House", 4.8, 67, false],
  ["eid-gathering-menu", "Eid Gathering Menu", "Family", 580, 50, "photo-1563379091339-03b21ab4a4f8", "Rafiqul Islam", "Dhaka Royal Catering", 4.9, 78, false],
  ["sultans-kacchi-kebab", "Sultan's Kacchi & Kebab", "Wedding", 720, 100, "photo-1567188040759-fb8a883dc6d8", "Tanvir Ahmed", "Sultan's Table", 4.9, 104, false],
  ["premium-pulao-set", "Premium Pulao Set", "Family", 480, 40, "photo-1596797038530-2c107229654b", "Rafiqul Islam", "Dhaka Royal Catering", 4.7, 52, false],
];

const descriptions: Record<string, string> = {
  Wedding: "Fragrant biryani, slow-cooked rezala, live kebab counter and royal desserts, served by a professional team.",
  Corporate: "Balanced, on-time lunch service with grilled items, fresh salads and soft drinks for busy teams.",
  Birthday: "Chicken biryani, kebab, cake, firni and a welcome drink - a complete celebration table.",
  Outdoor: "Live grill counters and generous platters, set up beautifully under the open sky.",
  Family: "Homely Bengali favourites with generous portions, served warm and family-style.",
};

export const demoPackages: CateringPackage[] = seeds.map(([id, name, category, price, minGuests, photo, managerName, businessName, rating, totalReviews, isFeatured], i) => ({
  id, name, category, pricePerPerson: price, minGuests, managerName, businessName, rating, totalReviews, isFeatured,
  description: descriptions[category],
  image: img(photo),
  images: [img(photo), IMAGES.banquet, img("photo-1551024506-0bccd828d307"), IMAGES.table],
  location: ["Dhanmondi, Dhaka", "Gulshan, Dhaka", "Uttara, Dhaka", "Mirpur, Dhaka"][i % 4],
  totalBookings: 40 + i * 13,
  isAvailable: true, isVisible: true,
  additionalInfo: "Includes serving staff, buffet setup, crockery and on-time delivery within Dhaka city.",
  menuItems: menu([
    ["Chicken Biryani", "Fragrant basmati layered with tender chicken, saffron and fried onion"],
    ["Beef Rezala", "Slow-cooked beef in creamy white gravy with mace and yoghurt"],
    ["Mutton Kacchi", "Traditional Dhaka-style kacchi with aloo bukhara and aromatic rice"],
    ["Mixed Vegetables", "Seasonal vegetables cooked home-style"],
  ]),
}));

const bk = (id: string, pkgIdx: number, customerName: string, eventDate: string, location: string, guestCount: number, status: Booking["status"], paymentStatus: Booking["paymentStatus"]): Booking => {
  const p = demoPackages[pkgIdx];
  return {
    id, packageId: p.id, packageName: p.name, packageImage: p.image, category: p.category,
    customerName, customerEmail: `${customerName.toLowerCase().replace(/[^a-z]+/g, ".")}@gmail.com`, customerPhone: "+880 1700-000000",
    managerName: p.managerName, businessName: p.businessName,
    eventType: p.category, eventDate, location, guestCount,
    specialInstructions: "Please keep the biryani mildly spiced for elderly guests and arrange extra seating near the stage.",
    pricePerPerson: p.pricePerPerson, totalAmount: p.pricePerPerson * guestCount, status, paymentStatus,
  };
};

export const demoBookings: Booking[] = [
  bk("CP-2026-1048", 0, "Shorafot Hossain", "2026-12-12", "Dhanmondi Convention Hall", 100, "completed", "pending"),
  bk("CP-2026-1051", 16, "Shorafot Hossain", "2026-12-28", "Uttara Community Centre", 150, "confirmed", "pending"),
  bk("CP-2026-1044", 5, "Shorafot Hossain", "2026-12-15", "Gulshan Office Tower", 200, "preparation", "pending"),
  bk("CP-2026-1039", 14, "Shorafot Hossain", "2026-11-02", "Mirpur, Dhaka", 120, "completed", "paid"),
  bk("CP-2026-1031", 17, "Shorafot Hossain", "2026-10-18", "Bashundhara R/A", 250, "completed", "paid"),
  bk("CP-2026-1055", 0, "Arif Rahman", "2026-12-20", "Dhanmondi, Dhaka", 300, "pending", "pending"),
  bk("CP-2026-1056", 8, "Nusrat Jahan", "2026-12-22", "Uttara, Dhaka", 80, "pending", "pending"),
  bk("CP-2026-1057", 4, "Tanvir Hasan", "2026-12-24", "Gulshan, Dhaka", 120, "pending", "pending"),
  bk("CP-2026-1058", 13, "Farhana Zaman", "2026-12-26", "Mirpur, Dhaka", 60, "in-progress", "pending"),
  bk("CP-2026-1020", 1, "Rahim Uddin", "2026-11-20", "Banani, Dhaka", 200, "completed", "paid"),
];

export const demoPayments: Payment[] = [
  { id: "pay-1", bookingId: "CP-2026-1039", customerName: "Shorafot Hossain", managerName: "Sharmin Sultana", businessName: "Grand Banquet House", amount: 48000, method: "Stripe", tranId: "CP1700000001", status: "paid", date: "2026-11-03" },
  { id: "pay-2", bookingId: "CP-2026-1031", customerName: "Shorafot Hossain", managerName: "Rafiqul Islam", businessName: "Dhaka Royal Catering", amount: 120000, method: "Stripe", tranId: "CP1700000002", status: "paid", date: "2026-10-19" },
  { id: "pay-3", bookingId: "CP-2026-1020", customerName: "Rahim Uddin", managerName: "Sharmin Sultana", businessName: "Grand Banquet House", amount: 170000, method: "Stripe", tranId: "CP1700000003", status: "paid", date: "2026-11-21" },
  { id: "pay-4", bookingId: "CP-2026-1048", customerName: "Shorafot Hossain", managerName: "Rafiqul Islam", businessName: "Dhaka Royal Catering", amount: 65000, method: "Stripe", tranId: "CP1700000004", status: "pending", date: "2026-12-13" },
  { id: "pay-5", bookingId: "CP-2026-1015", customerName: "Nusrat Jahan", managerName: "Tanvir Ahmed", businessName: "Sultan's Table", amount: 82500, method: "Stripe", tranId: "CP1700000005", status: "failed", date: "2026-11-28" },
  { id: "pay-6", bookingId: "CP-2026-1009", customerName: "Imran Chowdhury", managerName: "Nasrin Akter", businessName: "Bengal Heritage Catering", amount: 95000, method: "Stripe", tranId: "CP1700000006", status: "paid", date: "2026-10-30" },
];

export const demoUsers: DemoUser[] = [
  { id: "u-admin", name: "Admin", email: "admin@caterpro.com", phone: "+880 1700-000001", role: "admin", location: "Dhaka", isActive: true, joined: "2026-01-05", totalBookings: 0 },
  { id: "u-m1", name: "Rafiqul Islam", email: "rafiqul@dhakaroyal.com", phone: "+880 1711-111111", role: "manager", businessName: "Dhaka Royal Catering", location: "Dhanmondi, Dhaka", isActive: true, joined: "2026-02-11", totalBookings: 248 },
  { id: "u-m2", name: "Nasrin Akter", email: "nasrin@bengalheritage.com", phone: "+880 1722-222222", role: "manager", businessName: "Bengal Heritage Catering", location: "Mirpur, Dhaka", isActive: true, joined: "2026-03-02", totalBookings: 186 },
  { id: "u-m3", name: "Tanvir Ahmed", email: "tanvir@sultanstable.com", phone: "+880 1733-333333", role: "manager", businessName: "Sultan's Table", location: "Gulshan, Dhaka", isActive: true, joined: "2026-03-19", totalBookings: 154 },
  { id: "u-m4", name: "Sharmin Sultana", email: "sharmin@grandbanquet.com", phone: "+880 1744-444444", role: "manager", businessName: "Grand Banquet House", location: "Uttara, Dhaka", isActive: false, joined: "2026-04-08", totalBookings: 132 },
  { id: "u-c1", name: "Shorafot Hossain", email: "shorafot@gmail.com", phone: "+880 1755-555555", role: "customer", location: "Dhaka", isActive: true, joined: "2026-05-14", totalBookings: 12 },
  { id: "u-c2", name: "Arif Rahman", email: "arif@gmail.com", phone: "+880 1766-666666", role: "customer", location: "Dhanmondi, Dhaka", isActive: true, joined: "2026-06-01", totalBookings: 4 },
  { id: "u-c3", name: "Nusrat Jahan", email: "nusrat@gmail.com", phone: "+880 1777-777777", role: "customer", location: "Uttara, Dhaka", isActive: true, joined: "2026-06-21", totalBookings: 3 },
  { id: "u-c4", name: "Farhana Zaman", email: "farhana@gmail.com", phone: "+880 1788-888888", role: "customer", location: "Mirpur, Dhaka", isActive: true, joined: "2026-07-09", totalBookings: 5 },
  { id: "u-c5", name: "Rahim Uddin", email: "rahim@gmail.com", phone: "+880 1799-999999", role: "customer", location: "Banani, Dhaka", isActive: true, joined: "2026-08-03", totalBookings: 2 },
];

export const testimonials = [
  { name: "Farhana Rahman", event: "Wedding, Dhaka", rating: 5, text: "The food was exceptional and the service was flawless. CaterPro made our wedding planning so much easier - we just enjoyed the day." },
  { name: "Tanvir Hasan", event: "Corporate Lunch, Gulshan", rating: 5, text: "On time, every time. Our office lunches for 120 people now run without a single phone call to a caterer." },
  { name: "Nusrat Jahan", event: "Birthday, Uttara", rating: 5, text: "Transparent pricing and pay-after-service gave us full confidence. The birthday table looked beautiful." },
];

export const monthlyBookings = [
  { month: "Jul", bookings: 3, revenue: 180000 }, { month: "Aug", bookings: 4, revenue: 240000 },
  { month: "Sep", bookings: 5, revenue: 320000 }, { month: "Oct", bookings: 6, revenue: 410000 },
  { month: "Nov", bookings: 8, revenue: 560000 }, { month: "Dec", bookings: 10, revenue: 720000 },
];

export const bookingStatusDistribution = [
  { name: "Pending", value: 186, color: "#6B1F2A" }, { name: "Confirmed", value: 342, color: "#E9A13B" },
  { name: "Preparation", value: 228, color: "#C65D3A" }, { name: "Completed", value: 412, color: "#B98A7A" },
  { name: "Paid", value: 116, color: "#E5D5BE" },
];
