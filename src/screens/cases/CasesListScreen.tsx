// src/screens/cases/CasesListScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { theme } from '../../theme';
import { caseService } from '../../services/caseService';
import { CaseData } from '../../types';
import { SafeAreaView } from '../../components/SafeAreaView';

const CasesListScreen: React.FC = () => {
  const [cases, setCases] = useState<CaseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await caseService.getUserCases();
      
      console.log('result', result);
      if (result.success && result.data) {
        // Handle nested data structure: result.data.data or just result.data
        const casesData = result.data.data || result.data;
        console.log('cases data:', casesData);
        
        if (Array.isArray(casesData)) {
          setCases(casesData);
        } else {
          setError('Invalid data format received');
        }
      } else {
        setError(result.message || 'Failed to load cases');
      }
    } catch (err) {
      setError('An error occurred while loading cases');
      console.error('Error fetching cases:', err);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchCases();
    setRefreshing(false);
  };


  const renderCaseItem = ({ item }: { item: CaseData }) => (
    <TouchableOpacity style={styles.caseCard}>
      <View style={styles.caseHeader}>
        <Text style={styles.diaryNumber}>{item.diaryNumber}</Text>
        <View style={styles.courtBadge}>
          <Text style={styles.courtText}>{item.court}</Text>
        </View>
      </View>
      
      <View style={styles.caseInfo}>
        {item.caseType && (
          <Text style={styles.caseType}>Type: {item.caseType}</Text>
        )}
        
        {item.judgmentDate && (
          <Text style={styles.judgmentDate}>Date: {item.judgmentDate}</Text>
        )}
        
        {item.createdAt && (
          <Text style={styles.createdDate}>
            Added: {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        )}
      </View>
      
      {item.parties && (
        <Text style={styles.parties} numberOfLines={2}>
          {item.parties}
        </Text>
      )}
      
      {item.status && (
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (loading && cases.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary.default} />
        <Text style={styles.loadingText}>Loading cases...</Text>
      </View>
    );
  }

  if (error && cases.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchCases}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (cases.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyTitle}>No Cases Found</Text>
        <Text style={styles.emptySubtitle}>
          Add your first case to get started
        </Text>
        <TouchableOpacity style={styles.refreshButton} onPress={fetchCases}>
          <Text style={styles.refreshButtonText}>Refresh</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={cases}
        renderItem={renderCaseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary.default}
          />
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.default,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  caseCard: {
    backgroundColor: theme.colors.background.light,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  diaryNumber: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text.dark,
    flex: 1,
  },
  courtBadge: {
    backgroundColor: theme.colors.primary.light,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  courtText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.primary.dark,
  },
  caseType: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.light,
    marginBottom: 4,
  },
  caseInfo: {
    marginBottom: 8,
  },
  judgmentDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.light,
    marginBottom: 4,
  },
  createdDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text.light,
    marginBottom: 4,
  },
  parties: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.default,
    lineHeight: 20,
  },
  statusBadge: {
    backgroundColor: theme.colors.warning.light,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  statusText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: '600',
    color: theme.colors.warning.dark,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme.colors.background.default,
  },
  loadingText: {
    marginTop: 16,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.light,
  },
  errorText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.error.default,
    textAlign: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: theme.typography.fontSize['2xl'],
    fontWeight: 'bold',
    color: theme.colors.text.dark,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.light,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: theme.colors.primary.default,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: theme.colors.background.light,
    fontSize: theme.typography.fontSize.base,
    fontWeight: '600',
  },
  refreshButton: {
    backgroundColor: theme.colors.info.default,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  refreshButtonText: {
    color: theme.colors.background.light,
    fontSize: theme.typography.fontSize.base,
    fontWeight: '600',
  },
});

export default CasesListScreen;
