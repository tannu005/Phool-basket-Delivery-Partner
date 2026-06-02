import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, shadows } from '../theme';
import api from '../utils/api';

export default function HelpSupportScreen({ navigation }) {
  const [message, setMessage] = useState('');

  const handleSend = async () => {
    if (!message.trim()) {
      const msg = "Please enter a message before sending.";
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Error', msg);
      return;
    }
    
    try {
      const res = await api.post('/support', { subject: 'Other', message });
      if (res.data.success) {
        const msg = "Support ticket created! We'll get back to you shortly.";
        Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Success', msg);
        navigation.goBack();
      }
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to submit ticket';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Error', msg);
    }
  };

  const FAQItem = ({ question, answer }) => {
    const [expanded, setExpanded] = useState(false);
    return (
      <View style={styles.faqContainer}>
        <TouchableOpacity style={styles.faqQuestion} onPress={() => setExpanded(!expanded)}>
          <Text style={styles.faqQuestionText}>{question}</Text>
          <Ionicons name={expanded ? "chevron-up" : "chevron-down"} size={20} color={colors.textSecondary} />
        </TouchableOpacity>
        {expanded && (
          <View style={styles.faqAnswer}>
            <Text style={styles.faqAnswerText}>{answer}</Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help & Support</Text>
        <View style={{width: 48}} />
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.contactCard}>
          <Ionicons name="chatbubbles" size={32} color={colors.primary} style={styles.contactIcon} />
          <Text style={styles.contactTitle}>Contact Support</Text>
          <Text style={styles.contactSubtitle}>Having issues with an order or your account? Send us a message.</Text>
          
          <TextInput
            style={styles.messageInput}
            placeholder="Describe your issue here..."
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            textAlignVertical="top"
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Text style={styles.sendBtnText}>Send Message</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        
        <FAQItem 
          question="How do COD settlements work?" 
          answer="Cash collected from COD orders should be deposited daily into the Phool Basket partner account. Your pending balance will be cleared once the deposit is verified." 
        />
        <FAQItem 
          question="I can't find the delivery address." 
          answer="Try calling the customer using the phone icon on the Order Details screen. If they are unreachable, mark the order as 'Failed' with the reason 'Customer Unreachable'." 
        />
        <FAQItem 
          question="How are my earnings calculated?" 
          answer="Earnings are calculated based on base pay + distance + order value bonus. Weekly payouts are processed every Tuesday." 
        />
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
  contactCard: {
    backgroundColor: colors.card,
    padding: spacing.xl,
    borderRadius: radius.lg,
    alignItems: 'center',
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  contactIcon: {
    marginBottom: spacing.md,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  contactSubtitle: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  messageInput: {
    width: '100%',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 100,
    marginBottom: spacing.lg,
  },
  sendBtn: {
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xxl,
    borderRadius: radius.round,
  },
  sendBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
    marginLeft: spacing.xs,
  },
  faqContainer: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.card,
  },
  faqQuestionText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  faqAnswer: {
    padding: spacing.md,
    paddingTop: 0,
    backgroundColor: colors.card,
  },
  faqAnswerText: {
    color: colors.textSecondary,
    lineHeight: 20,
  },
});
