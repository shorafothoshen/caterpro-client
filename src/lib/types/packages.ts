export type FoodCategory = "Appetizer" | "Main Course" | "Dessert" | "Beverage";

export interface MenuItem { name: string; description: string; foodCategory: FoodCategory; image?: string }
export interface CateringPackage {
  id: string; name: string; description: string; category: string;
  image: string; images: string[]; pricePerPerson: number; minGuests: number;
  menuItems: MenuItem[]; managerName: string; businessName: string; location: string;
  rating: number; totalReviews: number; totalBookings: number;
  isFeatured?: boolean; isAvailable: boolean; isVisible: boolean; additionalInfo?: string; managerId?: string;
}
export interface Category { id: string; name: string; slug: string; description: string; image: string; packageCount: number }

export interface PackagesQuery {
  search?: string; categories?: string[]; maxPrice?: number; guests?: number;
  sort?: string; page?: number; limit?: number;
}
export interface PackagesPage { packages: CateringPackage[]; total: number; totalPages: number; page: number }
export interface PackagePayload {
  name: string; description: string; category: string; image: string; images: string[];
  pricePerPerson: number; minGuests: number; menuItems: CateringPackage["menuItems"];
  isAvailable?: boolean; isVisible?: boolean;
}
export interface CategoryPayload { name: string; description: string; image: string }
