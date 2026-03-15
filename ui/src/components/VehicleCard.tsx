import React, { useMemo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { API_BASE_URL, VehicleFeedItem } from '../services/api';

type VehicleCardProps = {
  item: VehicleFeedItem;
  showStatusBadge?: boolean;
};

function toImageUrl(urlOrPath?: string | null): string | null {
  if (!urlOrPath) {
    return null;
  }

  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath;
  }

  if (urlOrPath.startsWith('/')) {
    return `${API_BASE_URL}${urlOrPath}`;
  }

  return `${API_BASE_URL}/${urlOrPath}`;
}

function formatAmount(amount: string | number): string {
  const numeric = Number(amount);

  if (!Number.isNaN(numeric)) {
    return `Rs ${numeric.toLocaleString('en-IN')}`;
  }

  return `Rs ${amount}`;
}

function formatCity(item: VehicleFeedItem): string {
  if (item.city_name) {
    return item.city_name;
  }

  if (item.city) {
    return item.city;
  }

  if (item.location_city) {
    return item.location_city;
  }

  return 'City unavailable';
}

function getStatusStyle(status?: string) {
  switch (status) {
    case 'VERIFIED':
      return styles.statusVerified;
    case 'REJECTED':
      return styles.statusRejected;
    default:
      return styles.statusPending;
  }
}

function VehicleCard({ item, showStatusBadge = false }: VehicleCardProps) {
  const imageUrl = useMemo(
    () => toImageUrl(item.vehicle_image_url || item.vehicle_image),
    [item.vehicle_image, item.vehicle_image_url],
  );

  return (
    <View style={styles.card}>
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imageFallback]}>
            <Text style={styles.imageFallbackText}>No Image</Text>
          </View>
        )}
        {showStatusBadge ? (
          <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
            <Text style={styles.statusText}>{item.status || 'PENDING'}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.content}>
        <Text style={styles.vehicleNumber}>{item.vehicle_number}</Text>
        <Text style={styles.amount}>{formatAmount(item.amount)}</Text>
        <Text style={styles.description} numberOfLines={3}>
          {item.description}
        </Text>

        <View style={styles.locationRow}>
          <Text style={styles.pin}>📍</Text>
          <Text style={styles.city} numberOfLines={1}>
            {formatCity(item)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#0f172a',
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 190,
    backgroundColor: '#e2e8f0',
  },
  imageWrap: {
    position: 'relative',
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageFallbackText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    padding: 14,
    gap: 8,
  },
  vehicleNumber: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0f172a',
  },
  amount: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0b7f56',
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#334155',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  pin: {
    fontSize: 14,
    marginRight: 6,
  },
  city: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    flex: 1,
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    minHeight: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusVerified: {
    backgroundColor: '#16a34a',
  },
  statusPending: {
    backgroundColor: '#ca8a04',
  },
  statusRejected: {
    backgroundColor: '#dc2626',
  },
  statusText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});

export default VehicleCard;
