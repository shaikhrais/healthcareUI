/**
 * Refer Friend Screen
 * TASK-14.16 - Share app with friends
 *
 * Main screen for sharing app with friends via referral program
 * Features:
 * - Referral code display and sharing
 * - Social media integration
 * - Referral statistics
 * - Reward tracking
 * - Share via multiple channels
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Share,
  Clipboard,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Sharing from 'expo-sharing';

const API_BASE_URL = 'http://localhost:3001/api';

const ReferFriendScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [referralData, setReferralData] = useState(null);
  const [stats, setStats] = useState(null);
  const [rewards, setRewards] = useState(null);
  const [shareMessages, setShareMessages] = useState(null);

  useEffect(() => {
    fetchReferralData();
    fetchStats();
    fetchRewards();
    fetchShareMessages();
  }, []);

  const fetchReferralData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/referrals/my-code`);
      const data = await response.json();

      if (data.success) {
        setReferralData(data.data);
      }
    } catch (error) {
      console.error('Error fetching referral data:', error);
      Alert.alert('Error', 'Failed to load referral code');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/referrals/my-stats`);
      const data = await response.json();

      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchRewards = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/referrals/my-rewards`);
      const data = await response.json();

      if (data.success) {
        setRewards(data.data);
      }
    } catch (error) {
      console.error('Error fetching rewards:', error);
    }
  };

  const fetchShareMessages = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/referrals/share-message`);
      const data = await response.json();

      if (data.success) {
        setShareMessages(data.data.messages);
      }
    } catch (error) {
      console.error('Error fetching share messages:', error);
    }
  };

  const copyToClipboard = (text, label = 'Text') => {
    Clipboard.setString(text);
    Alert.alert('Copied!', `${label} copied to clipboard`);
  };

  const handleShare = async (method) => {
    if (!shareMessages) return;

    try {
      let message = shareMessages.default;
      const title = 'Join me on ExpoJane!';

      switch (method) {
        case 'native':
          await Share.share({
            title,
            message,
          });
          break;

        case 'sms':
          const smsUrl = `sms:?body=${encodeURIComponent(shareMessages.sms)}`;
          await Linking.openURL(smsUrl);
          break;

        case 'email':
          const emailUrl = `mailto:?subject=${encodeURIComponent(shareMessages.email.subject)}&body=${encodeURIComponent(shareMessages.email.body)}`;
          await Linking.openURL(emailUrl);
          break;

        case 'whatsapp':
          const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(shareMessages.short)}`;
          await Linking.openURL(whatsappUrl);
          break;

        case 'facebook':
          const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralData.referralLink)}`;
          await Linking.openURL(fbUrl);
          break;

        case 'twitter':
          const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessages.social)}`;
          await Linking.openURL(twitterUrl);
          break;

        default:
          await Share.share({
            title,
            message,
          });
      }

      // Track the share
      await trackShare(method);
    } catch (error) {
      if (error.message !== 'User cancelled') {
        Alert.alert('Error', 'Failed to share');
      }
    }
  };

  const trackShare = async (source) => {
    try {
      await fetch(`${API_BASE_URL}/referrals/send-invite`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source }),
      });
    } catch (error) {
      console.error('Error tracking share:', error);
    }
  };

  const handleClaimRewards = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/referrals/batch-claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          'Success!',
          `Claimed ${data.data.count} rewards worth $${data.data.totalClaimed}`,
          [{ text: 'OK', onPress: () => fetchRewards() }]
        );
        fetchStats();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to claim rewards');
    }
  };

  const renderReferralCard = () => (
    <View style={styles.referralCard}>
      <Text style={styles.cardTitle}>Your Referral Code</Text>

      <View style={styles.codeContainer}>
        <Text style={styles.codeText}>{referralData?.referralCode}</Text>
      </View>

      <TouchableOpacity
        style={styles.copyButton}
        onPress={() => copyToClipboard(referralData?.referralCode, 'Referral code')}
      >
        <Text style={styles.copyButtonText}>Copy Code</Text>
      </TouchableOpacity>

      <View style={styles.divider} />

      <View style={styles.linkContainer}>
        <Text style={styles.linkLabel}>Referral Link:</Text>
        <Text style={styles.linkText} numberOfLines={1}>
          {referralData?.referralLink}
        </Text>
        <TouchableOpacity
          style={styles.copyLinkButton}
          onPress={() => copyToClipboard(referralData?.referralLink, 'Referral link')}
        >
          <Text style={styles.copyLinkText}>Copy Link</Text>
        </TouchableOpacity>
      </View>

      {referralData?.referredUserReward && (
        <View style={styles.rewardInfo}>
          <Text style={styles.rewardTitle}>Your Friend Gets:</Text>
          <Text style={styles.rewardDescription}>
            {referralData.referredUserReward.description}
          </Text>
        </View>
      )}

      {referralData?.referrerReward && (
        <View style={styles.rewardInfo}>
          <Text style={styles.rewardTitle}>You Get:</Text>
          <Text style={styles.rewardDescription}>
            {referralData.referrerReward.description}
          </Text>
        </View>
      )}
    </View>
  );

  const renderStatsCard = () => {
    if (!stats) return null;

    return (
      <View style={styles.statsCard}>
        <Text style={styles.cardTitle}>Your Referrals</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total Invited</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.successValue]}>
              {stats.signedUp + stats.completed + stats.rewarded}
            </Text>
            <Text style={styles.statLabel}>Joined</Text>
          </View>

          <View style={styles.statItem}>
            <Text style={[styles.statValue, styles.pendingValue]}>
              {stats.pending}
            </Text>
            <Text style={styles.statLabel}>Pending</Text>
          </View>
        </View>

        <View style={styles.conversionRate}>
          <Text style={styles.conversionLabel}>Conversion Rate:</Text>
          <Text style={styles.conversionValue}>
            {stats.conversionRate.toFixed(1)}%
          </Text>
        </View>

        <View style={styles.earningsContainer}>
          <View style={styles.earningItem}>
            <Text style={styles.earningLabel}>Total Earned</Text>
            <Text style={styles.earningValue}>
              ${stats.totalRewardsEarned.toFixed(2)}
            </Text>
          </View>

          <View style={styles.earningItem}>
            <Text style={styles.earningLabel}>Unclaimed</Text>
            <Text style={[styles.earningValue, styles.unclaimedValue]}>
              ${(stats.totalRewardsEarned - stats.totalRewardsClaimed).toFixed(2)}
            </Text>
          </View>
        </View>

        {rewards && rewards.totalUnclaimed > 0 && (
          <TouchableOpacity
            style={styles.claimButton}
            onPress={handleClaimRewards}
          >
            <Text style={styles.claimButtonText}>
              Claim ${rewards.totalUnclaimed.toFixed(2)} ({rewards.count} rewards)
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderShareOptions = () => (
    <View style={styles.shareCard}>
      <Text style={styles.cardTitle}>Share With Friends</Text>

      <View style={styles.shareButtons}>
        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonPrimary]}
          onPress={() => handleShare('native')}
        >
          <Text style={styles.shareButtonIcon}>📤</Text>
          <Text style={styles.shareButtonText}>Share</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonSMS]}
          onPress={() => handleShare('sms')}
        >
          <Text style={styles.shareButtonIcon}>💬</Text>
          <Text style={styles.shareButtonText}>SMS</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonEmail]}
          onPress={() => handleShare('email')}
        >
          <Text style={styles.shareButtonIcon}>✉️</Text>
          <Text style={styles.shareButtonText}>Email</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonWhatsApp]}
          onPress={() => handleShare('whatsapp')}
        >
          <Text style={styles.shareButtonIcon}>📱</Text>
          <Text style={styles.shareButtonText}>WhatsApp</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonFacebook]}
          onPress={() => handleShare('facebook')}
        >
          <Text style={styles.shareButtonIcon}>👥</Text>
          <Text style={styles.shareButtonText}>Facebook</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.shareButton, styles.shareButtonTwitter]}
          onPress={() => handleShare('twitter')}
        >
          <Text style={styles.shareButtonIcon}>🐦</Text>
          <Text style={styles.shareButtonText}>Twitter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderReferralList = () => (
    <View style={styles.listCard}>
      <View style={styles.listHeader}>
        <Text style={styles.cardTitle}>Recent Referrals</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ReferralHistory')}
        >
          <Text style={styles.viewAllLink}>View All</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.viewHistoryButton}
        onPress={() => navigation.navigate('ReferralHistory')}
      >
        <Text style={styles.viewHistoryText}>View Detailed History</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00C1CA" />
        <Text style={styles.loadingText}>Loading referral data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Refer & Earn</Text>
        <Text style={styles.subtitle}>
          Share ExpoJane with friends and earn rewards!
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderReferralCard()}
        {renderStatsCard()}
        {renderShareOptions()}
        {renderReferralList()}

        <View style={styles.howItWorks}>
          <Text style={styles.howItWorksTitle}>How It Works</Text>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Share Your Code</Text>
              <Text style={styles.stepDescription}>
                Send your unique referral code to friends via SMS, email, or social media
              </Text>
            </View>
          </View>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Friend Signs Up</Text>
              <Text style={styles.stepDescription}>
                They use your code to create an account and get their welcome reward
              </Text>
            </View>
          </View>

          <View style={styles.stepContainer}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Earn Rewards</Text>
              <Text style={styles.stepDescription}>
                You both get rewards once they complete their first action
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  referralCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  codeContainer: {
    backgroundColor: '#F0F9FA',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#00C1CA',
    borderStyle: 'dashed',
    marginBottom: 12,
  },
  codeText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00C1CA',
    letterSpacing: 4,
  },
  copyButton: {
    backgroundColor: '#00C1CA',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  copyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 16,
  },
  linkContainer: {
    marginBottom: 16,
  },
  linkLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  linkText: {
    fontSize: 12,
    color: '#00C1CA',
    marginBottom: 8,
  },
  copyLinkButton: {
    alignSelf: 'flex-start',
  },
  copyLinkText: {
    color: '#00C1CA',
    fontSize: 14,
    fontWeight: '600',
  },
  rewardInfo: {
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  rewardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  rewardDescription: {
    fontSize: 14,
    color: '#666',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#00C1CA',
    marginBottom: 4,
  },
  successValue: {
    color: '#4CAF50',
  },
  pendingValue: {
    color: '#FF9800',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  conversionRate: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
    marginBottom: 16,
  },
  conversionLabel: {
    fontSize: 16,
    color: '#666',
  },
  conversionValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#00C1CA',
  },
  earningsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  earningItem: {
    flex: 1,
  },
  earningLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  earningValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  unclaimedValue: {
    color: '#FF9800',
  },
  claimButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  shareCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  shareButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  shareButton: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  shareButtonPrimary: {
    backgroundColor: '#00C1CA',
  },
  shareButtonSMS: {
    backgroundColor: '#4CAF50',
  },
  shareButtonEmail: {
    backgroundColor: '#2196F3',
  },
  shareButtonWhatsApp: {
    backgroundColor: '#25D366',
  },
  shareButtonFacebook: {
    backgroundColor: '#1877F2',
  },
  shareButtonTwitter: {
    backgroundColor: '#1DA1F2',
  },
  shareButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllLink: {
    color: '#00C1CA',
    fontSize: 14,
    fontWeight: '600',
  },
  viewHistoryButton: {
    backgroundColor: '#F0F9FA',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#00C1CA',
  },
  viewHistoryText: {
    color: '#00C1CA',
    fontSize: 16,
    fontWeight: '600',
  },
  howItWorks: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  howItWorksTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#00C1CA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
});

export default ReferFriendScreen;
