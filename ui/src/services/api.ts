import axios from 'axios';
import { Platform } from 'react-native';
import { getToken } from './secureStore';

export const API_BASE_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://127.0.0.1:8000';

const SEND_OTP_PATH = '/auth/send-otp/';
const VERIFY_OTP_PATH = '/auth/verify-otp/';
const FEED_PATH = '/api/feed/';
const LEGACY_FEED_PATH = '/api/vehicle-posts/';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(async config => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type VerifyOtpResponse = {
  token?: string;
  access?: string;
  refresh?: string;
  detail?: string;
};

type UploadAsset = {
  uri: string;
  type?: string | null;
  fileName?: string | null;
};

export type CreateVehiclePostPayload = {
  vehicleNumber: string;
  amount: string;
  description: string;
  latitude: number;
  longitude: number;
  image: UploadAsset;
};

export type VehicleFeedItem = {
  id: number;
  vehicle_number: string;
  amount: string | number;
  description: string;
  status?: 'VERIFIED' | 'PENDING' | 'REJECTED' | string;
  vehicle_image?: string | null;
  vehicle_image_url?: string | null;
  city?: string | null;
  city_name?: string | null;
  location_city?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
};

type ListResponse<T> = T[] | { results?: T[] };

export async function sendOtp(phoneNumber: string): Promise<void> {
  await api.post(SEND_OTP_PATH, {
    phone_number: phoneNumber,
  });
}

export async function verifyOtp(
  phoneNumber: string,
  otp: string,
): Promise<VerifyOtpResponse> {
  const { data } = await api.post<VerifyOtpResponse>(VERIFY_OTP_PATH, {
    phone_number: phoneNumber,
    otp,
  });
  return data;
}

function normalizeListResponse<T>(data: ListResponse<T>): T[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data.results)) {
    return data.results;
  }

  return [];
}

async function fetchFeedFromPath(path: string): Promise<VehicleFeedItem[]> {
  const { data } = await api.get<ListResponse<VehicleFeedItem>>(path);
  return normalizeListResponse(data);
}

export async function fetchPublicFeed(): Promise<VehicleFeedItem[]> {
  try {
    return await fetchFeedFromPath(FEED_PATH);
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return fetchFeedFromPath(LEGACY_FEED_PATH);
    }

    throw error;
  }
}

export async function fetchMyPosts(): Promise<VehicleFeedItem[]> {
  const { data } = await api.get<ListResponse<VehicleFeedItem>>('/api/vehicle-posts/my-posts/');
  return normalizeListResponse(data);
}

export async function createVehiclePost(
  payload: CreateVehiclePostPayload,
): Promise<void> {
  const formData = new FormData();

  formData.append('vehicle_number', payload.vehicleNumber.trim());
  formData.append('amount', payload.amount.trim());
  formData.append('description', payload.description.trim());
  formData.append('latitude', String(payload.latitude));
  formData.append('longitude', String(payload.longitude));
  formData.append('vehicle_image', {
    uri: payload.image.uri,
    type: payload.image.type || 'image/jpeg',
    name: payload.image.fileName || `vehicle-${Date.now()}.jpg`,
  } as never);

  await api.post('/api/vehicle-posts/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    const message = error.response?.data?.message;
    const fallback = error.response?.data?.error;
    return detail || message || fallback || error.message || 'Request failed';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong. Please try again.';
}
