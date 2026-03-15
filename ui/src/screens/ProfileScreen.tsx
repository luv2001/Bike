import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import VehicleCard from '../components/VehicleCard';
import { fetchMyPosts, getApiErrorMessage, VehicleFeedItem } from '../services/api';
import { useAuth } from '../services/auth';

const REQUIRED_DOCUMENTS = ['License', 'RC'];

function ProfileScreen() {
  const { signOut, phoneNumber } = useAuth();
  const [myPosts, setMyPosts] = useState<VehicleFeedItem[]>([]);
  const [isLoadingPosts, setIsLoadingPosts] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMyPosts = useCallback(async (refresh: boolean) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoadingPosts(true);
    }

    try {
      const posts = await fetchMyPosts();
      setMyPosts(posts);
      setError(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      if (refresh) {
        setIsRefreshing(false);
      } else {
        setIsLoadingPosts(false);
      }
    }
  }, []);

  useEffect(() => {
    loadMyPosts(false);
  }, [loadMyPosts]);

  const renderPost: ListRenderItem<VehicleFeedItem> = useCallback(
    ({ item }) => <VehicleCard item={item} showStatusBadge />,
    [],
  );

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      data={myPosts}
      renderItem={renderPost}
      keyExtractor={item => String(item.id)}
      refreshing={isRefreshing}
      onRefresh={() => loadMyPosts(true)}
      ListHeaderComponent={
        <View>
          <Text style={styles.title}>My Progress</Text>
          <Text style={styles.phoneText}>
            Phone: {phoneNumber || 'Not available in current session'}
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Verification Progress</Text>
            {REQUIRED_DOCUMENTS.map(document => (
              <View key={document} style={styles.docRow}>
                <View>
                  <Text style={styles.docName}>{document}</Text>
                  <Text style={styles.docStatus}>Status: Missing</Text>
                </View>
                <Pressable style={styles.uploadButton}>
                  <Text style={styles.uploadButtonText}>Upload</Text>
                </Pressable>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>My Posts</Text>
            {isLoadingPosts ? (
              <View style={styles.loaderRow}>
                <ActivityIndicator color="#0f172a" />
                <Text style={styles.loaderText}>Loading your posts...</Text>
              </View>
            ) : null}
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>
        </View>
      }
      ListEmptyComponent={
        !isLoadingPosts ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No posts yet</Text>
            <Text style={styles.emptyText}>Your submitted vehicles will appear here.</Text>
          </View>
        ) : null
      }
      ListFooterComponent={
        <PrimaryButton label="Log Out" onPress={signOut} style={styles.logoutButton} />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 110,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 6,
  },
  phoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 14,
  },
  section: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    backgroundColor: '#ffffff',
    padding: 14,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  docName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  docStatus: {
    marginTop: 2,
    fontSize: 13,
    color: '#64748b',
  },
  uploadButton: {
    backgroundColor: '#e2e8f0',
    borderRadius: 10,
    paddingHorizontal: 14,
    minHeight: 36,
    justifyContent: 'center',
  },
  uploadButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  loaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  loaderText: {
    marginLeft: 8,
    color: '#475569',
    fontSize: 14,
  },
  errorText: {
    marginTop: 8,
    color: '#dc2626',
    fontWeight: '600',
  },
  emptyState: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1e293b',
    marginBottom: 4,
  },
  emptyText: {
    color: '#64748b',
    fontSize: 14,
  },
  logoutButton: {
    marginTop: 8,
  },
});

export default ProfileScreen;
