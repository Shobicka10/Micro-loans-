import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAuth } from '../context/auth-context';

type ActionKey = 'apply' | 'repay' | 'upload' | 'emi';
type LoanRole = 'lender' | 'borrower';

const quickActions: Array<{
  key: ActionKey;
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}> = [
  { key: 'apply', label: 'Apply Loan', subtitle: 'Get quick approval', icon: 'document-text-outline', route: '/(tabs)/borrower' },
  { key: 'repay', label: 'Repay Loan', subtitle: 'Pay EMI safely', icon: 'cash-outline', route: '/(tabs)/borrower' },
  { key: 'upload', label: 'Upload Documents', subtitle: 'KYC in one tap', icon: 'cloud-upload-outline', route: '/(tabs)/profile' },
  { key: 'emi', label: 'EMI Schedule', subtitle: 'View repayment dates', icon: 'calendar-outline', route: '/(tabs)/profile' },
];

const featuredProducts = [
  { title: 'Personal Loan', icon: 'person-outline', color: '#2563eb', rate: '10.5% p.a.' },
  { title: 'Business Loan', icon: 'briefcase-outline', color: '#0f766e', rate: '13.2% p.a.' },
  { title: 'Emergency Loan', icon: 'flash-outline', color: '#f59e0b', rate: '11.8% p.a.' },
  { title: 'Education Loan', icon: 'school-outline', color: '#8b5cf6', rate: '9.9% p.a.' },
];

const timeline = [
  { title: 'Loan Applied', time: 'Today, 09:15', icon: 'paper-plane-outline', tone: '#2563eb' },
  { title: 'Loan Approved', time: 'Yesterday', icon: 'checkmark-circle-outline', tone: '#16a34a' },
  { title: 'EMI Paid', time: '2 days ago', icon: 'card-outline', tone: '#0f766e' },
  { title: 'Document Verified', time: 'This week', icon: 'shield-checkmark-outline', tone: '#f59e0b' },
];

const trustIndicators = [
  { label: 'Secure', icon: 'shield-checkmark-outline', color: '#16a34a' },
  { label: 'Fast', icon: 'flash-outline', color: '#f59e0b' },
  { label: 'Trusted', icon: 'people-outline', color: '#2563eb' },
  { label: 'RBI Compliant', icon: 'shield-outline', color: '#7c3aed' },
];

const borrowerMetrics = [
  { label: 'Current Loan Amount', value: '₹1,25,000' },
  { label: 'Remaining Balance', value: '₹42,000' },
  { label: 'Repayment Progress', value: '68%' },
  { label: 'EMI Countdown', value: '06 days' },
];

const lenderMetrics = [
  { label: 'Total Invested', value: '₹8.6L' },
  { label: 'Interest Earned', value: '₹72K' },
  { label: 'Active Borrowers', value: '24' },
  { label: 'Pending Applications', value: '07' },
];

function SectionHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionSubtitle}>{subtitle}</Text>
    </View>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statIcon}>
        <Ionicons name={icon} size={18} color="#2563eb" />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function ActionTile({
  label,
  subtitle,
  icon,
  onPress,
}: {
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}) {
  const scale = useMemo(() => new Animated.Value(1), []);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => {
        Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 28, bounciness: 2 }).start();
      }}
      onPressOut={() => {
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 28, bounciness: 2 }).start();
      }}
      style={({ hovered }) => [styles.actionWrap, hovered && styles.actionHovered]}
    >
      <Animated.View style={[styles.actionCard, { transform: [{ scale }] }]}>
        <View style={styles.actionIcon}><Ionicons name={icon} size={18} color="#fff" /></View>
        <Text style={styles.actionLabel}>{label}</Text>
        <Text style={styles.actionSubtitle}>{subtitle}</Text>
      </Animated.View>
    </Pressable>
  );
}

function RoleCard({
  role,
  title,
  subtitle,
  icon,
  tone,
  onPress,
}: {
  role: LoanRole;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  tone: string;
  onPress: () => void;
}) {
  const scale = useMemo(() => new Animated.Value(1), []);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => Animated.spring(scale, { toValue: 0.98, useNativeDriver: true }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start()}
      style={({ hovered }) => [styles.rolePress, hovered && styles.roleHover]}
    >
      <Animated.View style={[styles.roleCard, { borderColor: tone, transform: [{ scale }] }]}>
        <View style={[styles.roleIcon, { backgroundColor: tone }]}>
          <Ionicons name={icon} size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.roleTitle}>{title}</Text>
          <Text style={styles.roleSubtitle}>{subtitle}</Text>
        </View>
        <Ionicons name={role === 'lender' ? 'trending-up-outline' : 'person-outline'} size={18} color={tone} />
      </Animated.View>
    </Pressable>
  );
}

function InsightMeter({ label, value, percent }: { label: string; value: string; percent: number }) {
  return (
    <View style={styles.meterCard}>
      <View style={styles.meterRow}>
        <Text style={styles.meterLabel}>{label}</Text>
        <Text style={styles.meterValue}>{value}</Text>
      </View>
      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${percent}%` }]} />
      </View>
    </View>
  );
}

export default function MicroLoansHomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const { user, role } = useAuth();

  const activeRole = (role ?? user?.role ?? 'borrower') as LoanRole;

  const summaryCards = [
    { label: 'Eligible Loan Amount', value: '₹2,50,000', icon: 'wallet-outline' },
    { label: 'Active Loans', value: '03', icon: 'albums-outline' },
    { label: 'Outstanding Balance', value: '₹1,18,000', icon: 'warning-outline' },
    { label: 'Next EMI Date', value: '18 Jun 2026', icon: 'calendar-outline' },
  ];

  const borrowerProgress = 68;
  const creditScore = 782;
  const repaymentScore = 91;
  const eligibilityScore = 84;

  const handleAction = (route: string) => {
    router.push(route as any);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.heroShell}>
        <View style={styles.heroGlowTop} />
        <View style={styles.heroGlowBottom} />
        <View style={styles.heroHeader}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatarRing}>
              <Ionicons name="person-circle" size={48} color="#fff" />
            </View>
            <View style={styles.creditBadge}>
              <Ionicons name="shield-checkmark-outline" size={13} color="#2563eb" />
              <Text style={styles.creditBadgeText}>Credit {creditScore}</Text>
            </View>
          </View>

          <View style={styles.heroTextWrap}>
            <Text style={styles.heroKicker}>LoanConnect</Text>
            <Text style={styles.heroTitle}>Welcome back{user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}</Text>
            <Text style={styles.heroSubtitle}>Premium fintech dashboard for loans, borrowers and lenders.</Text>
          </View>

          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="notifications-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroStatsRow}>
          <View style={styles.heroStatBlock}>
            <Text style={styles.heroStatNumber}>{creditScore}</Text>
            <Text style={styles.heroStatLabel}>Credit Score</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatBlock}>
            <Text style={styles.heroStatNumber}>A+</Text>
            <Text style={styles.heroStatLabel}>Loan Grade</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStatBlock}>
            <Text style={styles.heroStatNumber}>92%</Text>
            <Text style={styles.heroStatLabel}>Trust Score</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Loan Summary" subtitle="Your current lending snapshot" />
        <View style={[styles.grid, isWide && styles.gridWide]}>
          {summaryCards.map((card) => (
            <StatCard key={card.label} label={card.label} value={card.value} icon={card.icon as keyof typeof Ionicons.glyphMap} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Quick Actions" subtitle="One-tap operations for your loan journey" />
        <View style={[styles.actionGrid, isWide && styles.actionGridWide]}>
          {quickActions.map((action) => (
            <ActionTile key={action.key} label={action.label} subtitle={action.subtitle} icon={action.icon} onPress={() => handleAction(action.route)} />
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Role Selection" subtitle="Switch between borrower and lender flows" />
        <View style={[styles.roleGrid, isWide && styles.roleGridWide]}>
          <RoleCard role="lender" title="Lender Card" subtitle="Invest, track returns and manage applications" icon="trending-up-outline" tone="#2563eb" onPress={() => router.push('/(tabs)/lender')} />
          <RoleCard role="borrower" title="Borrower Card" subtitle="Request loans, track repayments and eligibility" icon="person-outline" tone="#7c3aed" onPress={() => router.push('/(tabs)/borrower')} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Borrower Dashboard" subtitle="Repayment progress and running loan metrics" />
        <View style={[styles.dashboardGrid, isWide && styles.dashboardGridWide]}>
          {borrowerMetrics.map((item) => (
            <View key={item.label} style={styles.dashboardCard}>
              <Text style={styles.dashboardLabel}>{item.label}</Text>
              <Text style={styles.dashboardValue}>{item.value}</Text>
              {item.label === 'Repayment Progress' ? (
                <View style={styles.progressWrap}>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${borrowerProgress}%` }]} />
                  </View>
                  <Text style={styles.progressCaption}>{borrowerProgress}% paid</Text>
                </View>
              ) : item.label === 'EMI Countdown' ? (
                <View style={styles.countdownPill}><Text style={styles.countdownText}>{item.value}</Text></View>
              ) : null}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Lender Dashboard" subtitle="Investor performance and pipeline" />
        <View style={[styles.dashboardGrid, isWide && styles.dashboardGridWide]}>
          {lenderMetrics.map((item) => (
            <View key={item.label} style={styles.dashboardCard}>
              <Text style={styles.dashboardLabel}>{item.label}</Text>
              <Text style={styles.dashboardValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Featured Loan Products" subtitle="Popular offers available on the platform" />
        <View style={[styles.productGrid, isWide && styles.productGridWide]}>
          {featuredProducts.map((product) => (
            <View key={product.title} style={styles.productCard}>
              <View style={[styles.productIcon, { backgroundColor: product.color }]}>
                <Ionicons name={product.icon as keyof typeof Ionicons.glyphMap} size={20} color="#fff" />
              </View>
              <Text style={styles.productTitle}>{product.title}</Text>
              <Text style={styles.productRate}>{product.rate}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Recent Activity" subtitle="Timeline of your latest loan actions" />
        <View style={styles.timelineCard}>
          {timeline.map((item, index) => (
            <View key={item.title} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={[styles.timelineDot, { backgroundColor: item.tone }]} />
                {index !== timeline.length - 1 ? <View style={styles.timelineLine} /> : null}
              </View>
              <View style={styles.timelineContent}>
                <View style={styles.timelineHeader}>
                  <Text style={styles.timelineTitle}>{item.title}</Text>
                  <Text style={styles.timelineTime}>{item.time}</Text>
                </View>
                <Text style={styles.timelineMeta}>{item.title.toLowerCase().includes('approved') ? 'Approved by lender team' : 'Processed securely through LoanConnect'}</Text>
              </View>
              <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={18} color={item.tone} />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Trust Indicators" subtitle="Compliance and service assurances" />
        <View style={styles.trustRow}>
          {trustIndicators.map((item) => (
            <View key={item.label} style={styles.trustChip}>
              <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={16} color={item.color} />
              <Text style={styles.trustText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Financial Insights" subtitle="AI-assisted profile health and eligibility" />
        <View style={styles.insightsGrid}>
          <InsightMeter label="Credit Score" value={`${creditScore}`} percent={Math.min(100, Math.round((creditScore / 850) * 100))} />
          <InsightMeter label="Repayment Score" value={`${repaymentScore}%`} percent={repaymentScore} />
          <InsightMeter label="Loan Eligibility Meter" value={`${eligibilityScore}%`} percent={eligibilityScore} />
        </View>
      </View>

      <View style={styles.bottomNavCard}>
        {[
          { label: 'Home', icon: 'home-outline' },
          { label: 'Loans', icon: 'cash-outline' },
          { label: 'Borrowers', icon: 'people-outline' },
          { label: 'Lenders', icon: 'business-outline' },
          { label: 'Profile', icon: 'person-outline' },
        ].map((item, index) => (
          <View key={item.label} style={[styles.bottomNavItem, index === 0 && styles.bottomNavItemActive]}>
            <Ionicons name={item.icon as keyof typeof Ionicons.glyphMap} size={16} color={index === 0 ? '#fff' : '#64748b'} />
            <Text style={[styles.bottomNavText, index === 0 && styles.bottomNavTextActive]}>{item.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eef6ff',
  },
  content: {
    padding: 16,
    paddingBottom: 34,
    gap: 16,
  },
  heroShell: {
    backgroundColor: '#0f4ea8',
    borderRadius: 32,
    padding: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    shadowColor: '#0f4ea8',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  heroGlowTop: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.12)',
    top: -70,
    right: -70,
  },
  heroGlowBottom: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 100,
    backgroundColor: 'rgba(37,99,235,0.5)',
    bottom: -60,
    left: -60,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatarWrap: {
    width: 86,
    alignItems: 'center',
    gap: 8,
  },
  avatarRing: {
    width: 78,
    height: 78,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
  },
  creditBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  creditBadgeText: {
    color: '#0f4ea8',
    fontSize: 11,
    fontWeight: '900',
  },
  heroTextWrap: {
    flex: 1,
    paddingTop: 2,
  },
  heroKicker: {
    color: 'rgba(255,255,255,0.72)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    fontSize: 11,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 4,
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    maxWidth: 320,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  heroStatsRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 22,
    padding: 14,
  },
  heroStatBlock: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatNumber: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '900',
  },
  heroStatLabel: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  heroStatDivider: {
    width: 1,
    height: 34,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  section: {
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 30,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.95)',
    shadowColor: '#93c5fd',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
    gap: 14,
    backdropFilter: 'blur(12px)' as any,
  },
  sectionHeader: {
    gap: 4,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  gridWide: {
    justifyContent: 'space-between',
  },
  statCard: {
    flexGrow: 1,
    minWidth: 150,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.9)',
    gap: 6,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#dbeafe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionGridWide: {
    justifyContent: 'space-between',
  },
  actionWrap: {
    flexGrow: 1,
    minWidth: 150,
  },
  actionHovered: {
    transform: [{ translateY: -1 }],
  },
  actionCard: {
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(191,219,254,0.95)',
    shadowColor: '#0f4ea8',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
    gap: 6,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  actionSubtitle: {
    color: '#64748b',
    fontSize: 12,
  },
  roleGrid: {
    gap: 12,
  },
  roleGridWide: {
    flexDirection: 'row',
  },
  rolePress: {
    flex: 1,
  },
  roleHover: {
    transform: [{ translateY: -1 }],
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 1.5,
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.11,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  roleIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '900',
  },
  roleSubtitle: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  dashboardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  dashboardGridWide: {
    justifyContent: 'space-between',
  },
  dashboardCard: {
    flexGrow: 1,
    minWidth: 150,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  dashboardLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '700',
  },
  dashboardValue: {
    fontSize: 20,
    color: '#0f172a',
    fontWeight: '900',
    marginTop: 8,
  },
  progressWrap: {
    marginTop: 12,
    gap: 6,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 999,
  },
  progressCaption: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '800',
  },
  countdownPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#eff6ff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 12,
  },
  countdownText: {
    color: '#2563eb',
    fontWeight: '900',
    fontSize: 12,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  productGridWide: {
    justifyContent: 'space-between',
  },
  productCard: {
    flexGrow: 1,
    minWidth: 145,
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  productIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productTitle: {
    color: '#0f172a',
    fontWeight: '900',
    fontSize: 14,
  },
  productRate: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  timelineCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 14,
    gap: 12,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  timelineRail: {
    width: 18,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 4,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#dbeafe',
    marginTop: 4,
    minHeight: 26,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 4,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  timelineTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  timelineTime: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
  },
  timelineMeta: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },
  trustRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  trustChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  trustText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '800',
  },
  insightsGrid: {
    gap: 12,
  },
  meterCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#dbeafe',
    padding: 14,
    gap: 10,
  },
  meterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  meterLabel: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  meterValue: {
    color: '#2563eb',
    fontSize: 13,
    fontWeight: '900',
  },
  meterTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 999,
  },
  bottomNavCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0f4ea8',
    borderRadius: 24,
    padding: 12,
    gap: 8,
  },
  bottomNavItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 16,
  },
  bottomNavItemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  bottomNavText: {
    color: 'rgba(255,255,255,0.76)',
    fontSize: 10,
    fontWeight: '700',
  },
  bottomNavTextActive: {
    color: '#fff',
  },
});
