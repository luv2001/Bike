import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import VehicleCard from '../components/VehicleCard';
import { fetchPublicFeed, getApiErrorMessage, VehicleFeedItem } from '../services/api';

function HomeScreen() {
  const [feed, setFeed] = useState<VehicleFeedItem[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadFeed = useCallback(async (isRefresh: boolean) => {
    if (isRefresh) {
      setIsRefreshing(true);
    } else {
      setIsInitialLoading(true);
    }

    try {
      const items = await fetchPublicFeed();
      setFeed(items);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error));
    } finally {
      if (isRefresh) {
        setIsRefreshing(false);
      } else {
        setIsInitialLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadFeed(false);
  }, [loadFeed]);

  const handleRefresh = useCallback(() => {
    loadFeed(true);
  }, [loadFeed]);

  const renderVehicle: ListRenderItem<VehicleFeedItem> = useCallback(
    ({ item }) => <VehicleCard item={item} />,
    [],
  );

  if (isInitialLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.loaderText}>Loading public feed...</Text>
      </View>
    );
  }

  if (errorMessage && feed.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.title}>Public Feed</Text>
        <Text style={styles.errorText}>{errorMessage}</Text>
        <PrimaryButton label="Try Again" onPress={() => loadFeed(false)} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      data={feed}
      renderItem={renderVehicle}
      keyExtractor={item => String(item.id)}
      refreshing={isRefreshing}
      onRefresh={handleRefresh}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>Public Feed</Text>
          <Text style={styles.subtitle}>Verified vehicles from your community.</Text>
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No verified vehicles yet</Text>
          <Text style={styles.emptySubtitle}>Pull down to refresh and check again.</Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 96,
    flexGrow: 1,
  },
  header: {
    marginBottom: 14,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
  },
  loaderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
  },
  loaderText: {
    marginTop: 10,
    color: '#334155',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    padding: 20,
    justifyContent: 'center',
    gap: 14,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 4,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
  },
});

export default HomeScreen;
