import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';

export default function RatingsScreen({ navigation }) {
  const recentFeedback = [
    { id: '1', rating: 5, tag: 'Fast Delivery', comment: 'Super quick, thanks!' },
    { id: '2', rating: 5, tag: 'Polite', comment: 'Very friendly driver.' },
    { id: '3', rating: 4, tag: 'Careful', comment: 'Flowers arrived in perfect condition.' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ratings & Reviews</Text>
        <View style={{width: 48}} />
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreNumber}>4.8</Text>
          <View style={styles.stars}>
            {[1,2,3,4].map(i => <Ionicons key={i} name="star" size={24} color={colors.warning} />)}
            <Ionicons name="star-half" size={24} color={colors.warning} />
          </View>
          <Text style={styles.totalReviews}>Based on 142 deliveries</Text>
        </View>

        <View style={styles.complimentsSection}>
          <Text style={styles.sectionTitle}>Top Compliments</Text>
          <View style={styles.tagsContainer}>
            <View style={styles.tag}>
              <Ionicons name="flash" size={16} color={colors.primary} />
              <Text style={styles.tagText}>Fast (45)</Text>
            </View>
            <View style={styles.tag}>
              <Ionicons name="happy" size={16} color={colors.secondary} />
              <Text style={styles.tagText}>Polite (32)</Text>
            </View>
            <View style={styles.tag}>
              <Ionicons name="leaf" size={16} color={colors.success} />
              <Text style={styles.tagText}>Careful (28)</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Recent Feedback</Text>
        {recentFeedback.map(item => (
          <View key={item.id} style={styles.feedbackCard}>
            <View style={styles.feedbackHeader}>
              <View style={styles.starsSmall}>
                {[...Array(item.rating)].map((_, i) => (
                  <Ionicons key={i} name="star" size={14} color={colors.warning} />
                ))}
              </View>
              <View style={styles.feedbackTag}>
                <Text style={styles.feedbackTagText}>{item.tag}</Text>
              </View>
            </View>
            <Text style={styles.feedbackComment}>"{item.comment}"</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: spacing.xs,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  container: {
    flex: 1,
    padding: spacing.md,
  },
  scoreContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scoreNumber: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.text,
  },
  stars: {
    flexDirection: 'row',
    marginVertical: spacing.sm,
  },
  totalReviews: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  complimentsSection: {
    marginBottom: spacing.xl,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.round,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    marginLeft: 4,
    fontWeight: '500',
    color: colors.text,
  },
  feedbackCard: {
    backgroundColor: colors.card,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  feedbackHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  starsSmall: {
    flexDirection: 'row',
  },
  feedbackTag: {
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  feedbackTagText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
  feedbackComment: {
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
