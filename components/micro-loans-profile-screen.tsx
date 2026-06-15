import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { useAuth } from '../context/auth-context';

type FieldKey =
  | 'fullName'
  | 'mobileNumber'
  | 'email'
  | 'dob'
  | 'gender'
  | 'currentAddress'
  | 'permanentAddress'
  | 'city'
  | 'state'
  | 'pincode'
  | 'employmentType'
  | 'companyName'
  | 'monthlyIncome'
  | 'workExperience'
  | 'accountHolderName'
  | 'bankName'
  | 'accountNumber'
  | 'ifscCode'
  | 'upiId';

type UploadKey =
  | 'profilePhoto'
  | 'aadhaarCard'
  | 'panCard'
  | 'drivingLicense'
  | 'passport'
  | 'selfieVerification';

type UploadItem = {
  name: string;
  uri: string;
  mimeType?: string;
};

type FormState = Record<FieldKey, string>;
type UploadState = Record<UploadKey, UploadItem | null>;
type ValidationMap = Partial<Record<FieldKey | UploadKey, string>>;

const employmentOptions = ['Salaried', 'Self Employed', 'Business Owner', 'Freelancer', 'Student'];
const genderOptions = ['Male', 'Female', 'Other', 'Prefer not to say'];
const languageOptions = ['English', 'Hindi', 'বাংলা', 'தமிழ்'];

const initialFormState: FormState = {
  fullName: '',
  mobileNumber: '',
  email: '',
  dob: '',
  gender: '',
  currentAddress: '',
  permanentAddress: '',
  city: '',
  state: '',
  pincode: '',
  employmentType: '',
  companyName: '',
  monthlyIncome: '',
  workExperience: '',
  accountHolderName: '',
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
};

const initialUploads: UploadState = {
  profilePhoto: null,
  aadhaarCard: null,
  panCard: null,
  drivingLicense: null,
  passport: null,
  selfieVerification: null,
};

const sectionProgress = [
  { label: 'Profile', value: 20 },
  { label: 'Address', value: 35 },
  { label: 'Employment', value: 52 },
  { label: 'Bank', value: 68 },
  { label: 'KYC', value: 84 },
  { label: 'Settings', value: 92 },
];

const summaryStats = [
  { label: 'Active Loans', value: '3', icon: 'albums-outline' },
  { label: 'Total Loans Taken', value: '₹8.4L', icon: 'cash-outline' },
  { label: 'Pending Amount', value: '₹1.2L', icon: 'hourglass-outline' },
  { label: 'Total Repaid', value: '₹6.8L', icon: 'checkmark-done-outline' },
  { label: 'Next EMI', value: '18 Jun', icon: 'calendar-outline' },
];

const loanDots = [0, 1, 2, 3, 4];

function FieldCard({
  label,
  icon,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
  error,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: React.ComponentProps<typeof TextInput>['keyboardType'];
  multiline?: boolean;
  error?: string;
}) {
  return (
    <View style={styles.fieldCard}>
      <View style={styles.labelRow}>
        <View style={styles.labelIcon}>
          <Ionicons name={icon} size={16} color="#2563eb" />
        </View>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder ?? label}
        placeholderTextColor="#94a3b8"
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputMultiline, error && styles.inputError]}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

function SelectChipRow({
  label,
  icon,
  options,
  value,
  onSelect,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  options: string[];
  value: string;
  onSelect: (next: string) => void;
}) {
  return (
    <View style={styles.fieldCard}>
      <View style={styles.labelRow}>
        <View style={styles.labelIcon}>
          <Ionicons name={icon} size={16} color="#2563eb" />
        </View>
        <Text style={styles.fieldLabel}>{label}</Text>
      </View>
      <View style={styles.chipWrap}>
        {options.map((option) => {
          const active = value === option;
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onSelect(option)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function UploadTile({
  title,
  subtitle,
  icon,
  file,
  onPick,
  error,
}: {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  file: UploadItem | null;
  onPick: () => Promise<void>;
  error?: string;
}) {
  return (
    <TouchableOpacity style={[styles.uploadCard, error && styles.uploadCardError]} onPress={onPick} activeOpacity={0.85}>
      <View style={styles.uploadLeft}>
        <View style={styles.uploadIcon}>
          <Ionicons name={icon} size={18} color="#2563eb" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.uploadTitle}>{title}</Text>
          <Text style={styles.uploadSubtitle}>{subtitle}</Text>
          <Text style={styles.uploadFileName} numberOfLines={1}>
            {file ? file.name : 'Tap to upload or replace'}
          </Text>
        </View>
      </View>
      <Ionicons name={file ? 'checkmark-circle' : 'cloud-upload-outline'} size={22} color={file ? '#16a34a' : '#2563eb'} />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </TouchableOpacity>
  );
}

function SectionHeader({ title, subtitle, icon }: { title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionIconBubble}>
          <Ionicons name={icon} size={18} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        </View>
      </View>
    </View>
  );
}

export default function MicroLoansProfileScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const { user, updateProfile, logout } = useAuth();

  const [form, setForm] = useState<FormState>({
    ...initialFormState,
    fullName: user?.full_name ?? '',
    mobileNumber: user?.mobile ?? user?.phone_number ?? '',
    email: user?.email ?? '',
    currentAddress: user?.address ?? '',
    permanentAddress: user?.address ?? '',
    city: user?.city ?? '',
    state: user?.state ?? '',
    pincode: user?.pincode ?? '',
    gender: '',
    dob: '',
    employmentType: '',
    companyName: '',
    monthlyIncome: '',
    workExperience: '',
    accountHolderName: user?.full_name ?? '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
  });
  const [uploads, setUploads] = useState<UploadState>(initialUploads);
  const [errors, setErrors] = useState<ValidationMap>({});
  const [saving, setSaving] = useState(false);
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState('English');

  const completion = useMemo(() => {
    const completeFields = Object.values(form).filter((value) => String(value).trim().length > 0).length;
    const completeUploads = Object.values(uploads).filter(Boolean).length;
    const total = Object.keys(form).length + Object.keys(uploads).length;
    return Math.min(100, Math.round(((completeFields + completeUploads) / total) * 100));
  }, [form, uploads]);

  const statsGridStyle = [styles.statsGrid, isWide && styles.statsGridWide];
  const formGridStyle = [styles.formGrid, isWide && styles.formGridWide];

  const setField = (field: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const pickUpload = async (key: UploadKey) => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (result.canceled || !result.assets?.length) {
      return;
    }

    const asset = result.assets[0];
    setUploads((prev) => ({
      ...prev,
      [key]: {
        name: asset.name,
        uri: asset.uri,
        mimeType: asset.mimeType ?? undefined,
      },
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const validate = () => {
    const nextErrors: ValidationMap = {};
    const requiredFields: FieldKey[] = [
      'fullName',
      'mobileNumber',
      'email',
      'dob',
      'gender',
      'currentAddress',
      'city',
      'state',
      'pincode',
      'employmentType',
      'companyName',
      'monthlyIncome',
      'workExperience',
      'accountHolderName',
      'bankName',
      'accountNumber',
      'ifscCode',
      'upiId',
    ];

    requiredFields.forEach((field) => {
      if (!form[field].trim()) {
        nextErrors[field] = 'Required';
      }
    });

    (['profilePhoto', 'aadhaarCard', 'panCard', 'drivingLicense', 'passport', 'selfieVerification'] as UploadKey[]).forEach((key) => {
      if (!uploads[key]) {
        nextErrors[key] = 'Upload required';
      }
    });

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email';
    }

    if (form.pincode && !/^\d{6}$/.test(form.pincode)) {
      nextErrors.pincode = 'Enter a 6-digit pincode';
    }

    if (form.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.toUpperCase())) {
      nextErrors.ifscCode = 'Invalid IFSC code';
    }

    if (form.upiId && !form.upiId.includes('@')) {
      nextErrors.upiId = 'Invalid UPI ID';
    }

    return nextErrors;
  };

  const onSave = async () => {
    const nextErrors = validate();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      Alert.alert('Check your profile', 'Please complete the highlighted fields.');
      return;
    }

    try {
      setSaving(true);
      await updateProfile({
        full_name: form.fullName,
        mobile: form.mobileNumber,
        email: form.email,
        address: form.currentAddress,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        secondary_mobile: '',
        id_proof_type: 'aadhaar',
        id_proof_url: uploads.aadhaarCard?.uri ?? '',
        documents: Object.entries(uploads).map(([type, file], index) => ({
          id: `${type}-${index}`,
          name: file?.name ?? type,
          type,
          uri: file?.uri ?? '',
          uploadedAt: new Date().toISOString(),
        })),
      });

      Alert.alert('Saved', 'Profile information updated successfully.');
    } catch (error) {
      Alert.alert('Error', 'Unable to save profile right now.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.avatarShell}>
              <View style={styles.avatarGradient}>
                <Ionicons name="person-circle" size={72} color="#fff" />
              </View>
              <TouchableOpacity style={styles.photoPill} onPress={() => pickUpload('profilePhoto')}>
                <Ionicons name="camera-outline" size={14} color="#2563eb" />
                <Text style={styles.photoPillText}>Upload Photo</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.heroKicker}>Micro Loans Profile</Text>
              <Text style={styles.heroTitle}>{form.fullName || 'Your Name Here'}</Text>
              <Text style={styles.heroSubtitle}>Professional fintech profile with KYC, bank and loan summary details.</Text>

              <View style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View style={[styles.progressFill, { width: `${completion}%` }]} />
                </View>
                <Text style={styles.progressText}>{completion}% complete</Text>
              </View>
            </View>
          </View>

          <View style={styles.heroStatsRow}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>₹12.4L</Text>
              <Text style={styles.heroStatLabel}>Credit Utilized</Text>
            </View>
            <View style={styles.heroStatDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>A+</Text>
              <Text style={styles.heroStatLabel}>Risk Tier</Text>
            </View>
          </View>
        </View>

        <View style={styles.dashboardStrip}>
          {sectionProgress.map((item) => (
            <View key={item.label} style={styles.stripItem}>
              <Text style={styles.stripValue}>{item.value}%</Text>
              <Text style={styles.stripLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Loan Summary Dashboard" subtitle="Snapshot of your current lending profile" icon="stats-chart-outline" />
          <View style={statsGridStyle}>
            {summaryStats.map((stat) => (
              <View key={stat.label} style={styles.summaryCard}>
                <View style={styles.summaryIconBox}>
                  <Ionicons name={stat.icon as keyof typeof Ionicons.glyphMap} size={18} color="#2563eb" />
                </View>
                <Text style={styles.summaryValue}>{stat.value}</Text>
                <Text style={styles.summaryLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Personal Information" subtitle="Core identity and contact details" icon="person-outline" />
          <View style={formGridStyle}>
            <FieldCard label="Full Name" icon="person-outline" value={form.fullName} onChangeText={(value) => setField('fullName', value)} error={errors.fullName} />
            <FieldCard label="Mobile Number" icon="call-outline" value={form.mobileNumber} onChangeText={(value) => setField('mobileNumber', value)} keyboardType="phone-pad" error={errors.mobileNumber} />
            <FieldCard label="Email" icon="mail-outline" value={form.email} onChangeText={(value) => setField('email', value)} keyboardType="email-address" error={errors.email} />
            <FieldCard label="DOB" icon="calendar-outline" value={form.dob} onChangeText={(value) => setField('dob', value)} placeholder="DD/MM/YYYY" error={errors.dob} />
          </View>
          <SelectChipRow label="Gender" icon="male-female-outline" options={genderOptions} value={form.gender} onSelect={(value) => setField('gender', value)} />
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Address Information" subtitle="Where you live and receive correspondence" icon="map-outline" />
          <View style={formGridStyle}>
            <FieldCard label="Current Address" icon="home-outline" value={form.currentAddress} onChangeText={(value) => setField('currentAddress', value)} multiline error={errors.currentAddress} />
            <FieldCard label="Permanent Address" icon="business-outline" value={form.permanentAddress} onChangeText={(value) => setField('permanentAddress', value)} multiline />
            <FieldCard label="City" icon="location-outline" value={form.city} onChangeText={(value) => setField('city', value)} error={errors.city} />
            <FieldCard label="State" icon="navigate-outline" value={form.state} onChangeText={(value) => setField('state', value)} error={errors.state} />
            <FieldCard label="Pincode" icon="pin-outline" value={form.pincode} onChangeText={(value) => setField('pincode', value)} keyboardType="number-pad" error={errors.pincode} />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Employment Information" subtitle="Income and work profile for underwriting" icon="briefcase-outline" />
          <SelectChipRow label="Employment Type" icon="options-outline" options={employmentOptions} value={form.employmentType} onSelect={(value) => setField('employmentType', value)} />
          <View style={formGridStyle}>
            <FieldCard label="Company Name" icon="storefront-outline" value={form.companyName} onChangeText={(value) => setField('companyName', value)} error={errors.companyName} />
            <FieldCard label="Monthly Income" icon="cash-outline" value={form.monthlyIncome} onChangeText={(value) => setField('monthlyIncome', value)} keyboardType="number-pad" error={errors.monthlyIncome} />
            <FieldCard label="Work Experience" icon="time-outline" value={form.workExperience} onChangeText={(value) => setField('workExperience', value)} placeholder="e.g. 4 years" error={errors.workExperience} />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Bank Details" subtitle="Payment rails for loan disbursal and repayment" icon="card-outline" />
          <View style={formGridStyle}>
            <FieldCard label="Account Holder Name" icon="person-outline" value={form.accountHolderName} onChangeText={(value) => setField('accountHolderName', value)} error={errors.accountHolderName} />
            <FieldCard label="Bank Name" icon="business-outline" value={form.bankName} onChangeText={(value) => setField('bankName', value)} error={errors.bankName} />
            <FieldCard label="Account Number" icon="lock-closed-outline" value={form.accountNumber} onChangeText={(value) => setField('accountNumber', value)} keyboardType="number-pad" error={errors.accountNumber} />
            <FieldCard label="IFSC Code" icon="barcode-outline" value={form.ifscCode} onChangeText={(value) => setField('ifscCode', value.toUpperCase())} error={errors.ifscCode} />
            <FieldCard label="UPI ID" icon="qr-code-outline" value={form.upiId} onChangeText={(value) => setField('upiId', value)} error={errors.upiId} />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="KYC Verification" subtitle="Identity documents and verification status" icon="shield-checkmark-outline" />
          <View style={styles.kycStatusCard}>
            <View style={styles.statusDot} />
            <View style={{ flex: 1 }}>
              <Text style={styles.statusTitle}>Verification in progress</Text>
              <Text style={styles.statusSubtitle}>Upload all documents to move to approved status</Text>
            </View>
            <View style={styles.statusBadge}><Text style={styles.statusBadgeText}>Pending</Text></View>
          </View>
          <View style={styles.uploadList}>
            <UploadTile title="Aadhaar Card Upload" subtitle="Front and back or masked PDF" icon="id-card-outline" file={uploads.aadhaarCard} onPick={() => pickUpload('aadhaarCard')} error={errors.aadhaarCard} />
            <UploadTile title="PAN Card Upload" subtitle="Government issued PAN document" icon="card-outline" file={uploads.panCard} onPick={() => pickUpload('panCard')} error={errors.panCard} />
            <UploadTile title="Driving License Upload" subtitle="Optional alternate ID" icon="car-sport-outline" file={uploads.drivingLicense} onPick={() => pickUpload('drivingLicense')} error={errors.drivingLicense} />
            <UploadTile title="Passport Upload" subtitle="Optional passport scan" icon="airplane-outline" file={uploads.passport} onPick={() => pickUpload('passport')} error={errors.passport} />
            <UploadTile title="Selfie Verification Upload" subtitle="Live selfie for face match" icon="camera-reverse-outline" file={uploads.selfieVerification} onPick={() => pickUpload('selfieVerification')} error={errors.selfieVerification} />
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <SectionHeader title="Settings" subtitle="Profile preferences and account controls" icon="settings-outline" />
          <View style={styles.settingsCard}>
            <SettingRow icon="key-outline" label="Change Password" value="Reset secure password" />
            <Divider />
            <SettingSwitch icon="notifications-outline" label="Notification Settings" value={notificationEnabled} onValueChange={() => setNotificationEnabled((prev) => !prev)} />
            <Divider />
            <SettingPicker icon="language-outline" label="Language Selection" value={selectedLanguage} options={languageOptions} onChange={setSelectedLanguage} />
            <Divider />
            <TouchableOpacity style={styles.logoutRow} onPress={logout}>
              <View style={styles.settingIconWrap}><Ionicons name="log-out-outline" size={18} color="#dc2626" /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.settingLabel}>Logout</Text>
                <Text style={styles.settingValue}>Sign out of the current account</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.secondaryButton} onPress={() => setForm(initialFormState)}>
            <Ionicons name="refresh-outline" size={16} color="#2563eb" />
            <Text style={styles.secondaryButtonText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.primaryButton, saving && styles.primaryButtonDisabled]} onPress={onSave} disabled={saving}>
            <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
            <Text style={styles.primaryButtonText}>{saving ? 'Saving...' : 'Save Profile'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function SettingRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIconWrap}><Ionicons name={icon} size={18} color="#2563eb" /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingValue}>{value}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
    </View>
  );
}

function SettingSwitch({
  icon,
  label,
  value,
  onValueChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: boolean;
  onValueChange: () => void;
}) {
  return (
    <TouchableOpacity style={styles.settingRow} onPress={onValueChange}>
      <View style={styles.settingIconWrap}><Ionicons name={icon} size={18} color="#2563eb" /></View>
      <View style={{ flex: 1 }}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingValue}>{value ? 'Enabled' : 'Disabled'}</Text>
      </View>
      <View style={[styles.switchTrack, value && styles.switchTrackOn]}>
        <View style={[styles.switchThumb, value && styles.switchThumbOn]} />
      </View>
    </TouchableOpacity>
  );
}

function SettingPicker({
  icon,
  label,
  value,
  options,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.settingColumn}>
      <View style={styles.settingRow}>
        <View style={styles.settingIconWrap}><Ionicons name={icon} size={18} color="#2563eb" /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.settingLabel}>{label}</Text>
          <Text style={styles.settingValue}>{value}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
      </View>
      <View style={styles.languageRow}>
        {options.map((option) => {
          const active = option === value;
          return (
            <TouchableOpacity key={option} style={[styles.languageChip, active && styles.languageChipActive]} onPress={() => onChange(option)}>
              <Text style={[styles.languageChipText, active && styles.languageChipTextActive]}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#eff6ff',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 36,
    gap: 16,
  },
  heroCard: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
    borderColor: '#dbeafe',
    shadowColor: '#1e3a8a',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  avatarShell: {
    width: 110,
    alignItems: 'center',
    gap: 10,
  },
  avatarGradient: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPill: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    backgroundColor: '#eff6ff',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  photoPillText: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '700',
  },
  heroKicker: {
    color: '#2563eb',
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroTitle: {
    color: '#0f172a',
    fontSize: 26,
    fontWeight: '900',
    marginTop: 4,
  },
  heroSubtitle: {
    color: '#475569',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  progressRow: {
    marginTop: 14,
    gap: 6,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: '#dbeafe',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563eb',
    borderRadius: 999,
  },
  progressText: {
    color: '#475569',
    fontSize: 12,
    fontWeight: '700',
  },
  heroStatsRow: {
    marginTop: 18,
    backgroundColor: '#f8fbff',
    borderRadius: 20,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    fontSize: 22,
    color: '#0f172a',
    fontWeight: '900',
  },
  heroStatLabel: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 4,
    fontWeight: '600',
  },
  heroStatDivider: {
    width: 1,
    height: 36,
    backgroundColor: '#dbeafe',
  },
  dashboardStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stripItem: {
    flexGrow: 1,
    minWidth: 100,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  stripValue: {
    color: '#2563eb',
    fontSize: 18,
    fontWeight: '900',
  },
  stripLabel: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '700',
  },
  sectionBlock: {
    backgroundColor: '#ffffff',
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: '#dbeafe',
    gap: 16,
  },
  sectionHeader: {
    gap: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  sectionIconBubble: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 18,
    fontWeight: '900',
  },
  sectionSubtitle: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 3,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statsGridWide: {
    justifyContent: 'space-between',
  },
  summaryCard: {
    flexGrow: 1,
    minWidth: 145,
    backgroundColor: '#f8fbff',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
    gap: 8,
  },
  summaryIconBox: {
    width: 34,
    height: 34,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
  },
  summaryValue: {
    color: '#0f172a',
    fontSize: 20,
    fontWeight: '900',
  },
  summaryLabel: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  formGrid: {
    gap: 12,
  },
  formGridWide: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  fieldCard: {
    backgroundColor: '#f8fbff',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    flexGrow: 1,
    minWidth: 160,
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  labelIcon: {
    width: 28,
    height: 28,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
  },
  fieldLabel: {
    color: '#0f172a',
    fontSize: 13,
    fontWeight: '800',
  },
  input: {
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
    color: '#0f172a',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  inputMultiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#ef4444',
    backgroundColor: '#fff7f7',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 11,
    fontWeight: '700',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  chipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  chipText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  uploadList: {
    gap: 12,
  },
  uploadCard: {
    backgroundColor: '#f8fbff',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#dbeafe',
    gap: 8,
  },
  uploadCardError: {
    borderColor: '#ef4444',
  },
  uploadLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  uploadIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
  },
  uploadTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  uploadSubtitle: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  uploadFileName: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 4,
  },
  kycStatusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#f59e0b',
  },
  statusTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '900',
  },
  statusSubtitle: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  statusBadgeText: {
    color: '#b45309',
    fontSize: 11,
    fontWeight: '900',
  },
  settingsCard: {
    backgroundColor: '#f8fbff',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#dbeafe',
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    backgroundColor: '#fff7f7',
  },
  settingColumn: {
    gap: 10,
  },
  settingIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dbeafe',
  },
  settingLabel: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '800',
  },
  settingValue: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#dbeafe',
    marginHorizontal: 14,
  },
  switchTrack: {
    width: 48,
    height: 28,
    borderRadius: 999,
    backgroundColor: '#cbd5e1',
    padding: 3,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: '#2563eb',
    alignItems: 'flex-end',
  },
  switchThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
  },
  switchThumbOn: {
    backgroundColor: '#eff6ff',
  },
  languageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  languageChip: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#bfdbfe',
    backgroundColor: '#fff',
  },
  languageChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  languageChipText: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '700',
  },
  languageChipTextActive: {
    color: '#fff',
  },
  actionBar: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    borderRadius: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
  },
  secondaryButton: {
    width: 118,
    borderRadius: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#bfdbfe',
  },
  secondaryButtonText: {
    color: '#2563eb',
    fontSize: 14,
    fontWeight: '900',
  },
});
