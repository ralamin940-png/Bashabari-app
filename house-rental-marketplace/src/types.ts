export type UserRole = 'landlord' | 'tenant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatarUrl: string;
}

export type PropertyCategory = 'Apartment' | 'Sublet' | 'Bachelor Room' | 'Commercial Space' | 'Duplex House';

export interface PropertyListing {
  id: string;
  landlordId: string;
  landlordName: string;
  landlordPhone: string;
  title: string;
  description: string;
  price: number; // in BDT (৳) or currency units
  location: string; // e.g., "Gulshan, Dhaka"
  address: string; // detailed address
  bedrooms: number;
  bathrooms: number;
  area: number; // in sq ft
  images: string[];
  createdAt: string;
  availableFrom: string;
  category: PropertyCategory;
  isNegotiable: boolean;
  featured: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  propertyId: string;
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  tenantId: string;
  tenantName: string;
  landlordId: string;
  landlordName: string;
  propertyId: string;
  propertyTitle: string;
  propertyPrice: number;
  propertyImage: string;
  lastMessage: string;
  lastMessageTime: string;
}
