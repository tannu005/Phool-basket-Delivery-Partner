import React from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Alert, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';
import api from '../utils/api';

export default function EditProfileScreen({ navigation }) {
  const { user, updateUser } = React.useContext(AuthContext);
  
  const [name, setName] = React.useState(user?.name || '');
  const [mobile, setMobile] = React.useState(user?.phone || user?.mobile || '');
  const [avatarUri, setAvatarUri] = React.useState(user?.avatar || null);
  const [loading, setLoading] = React.useState(false);
  const [avatarFile, setAvatarFile] = React.useState(null);

  const handleUploadPhoto = () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = e.target.files[0];
        if (file) {
          setAvatarFile(file);
          const reader = new FileReader();
          reader.onload = (event) => {
            setAvatarUri(event.target.result);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    } else {
      Alert.alert('Upload Photo', 'In a native app, this would open your camera roll.');
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await api.put('/auth/me', { name, phone: mobile });
      
      let finalAvatarUrl = avatarUri;
      if (avatarFile) {
        const formData = new FormData();
        formData.append('image', avatarFile);
        const avatarRes = await api.put('/auth/me/avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (avatarRes.data.success) {
          finalAvatarUrl = avatarRes.data.data.user.avatar;
        }
      }

      updateUser({ ...user, name, phone: mobile, mobile: mobile, avatar: finalAvatarUrl });
      
      const msg = 'Profile Updated Successfully!';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Success', msg);
      navigation.goBack();
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to update profile';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{width: 48}} />
      </View>

      <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
        {/* Photo Upload Mock */}
        <View style={styles.photoSection}>
          <TouchableOpacity style={styles.avatarPlaceholder} onPress={handleUploadPhoto}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={{ width: 100, height: 100, borderRadius: 50 }} />
            ) : (
              <Ionicons name="person" size={50} color="#fff" />
            )}
            <View style={styles.editPhotoBadge}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.photoText}>Upload New Photo</Text>
        </View>

        {/* Contact Info */}
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <Text style={styles.label}>Full Name</Text>
        <TextInput 
          style={styles.input} 
          value={name} 
          onChangeText={setName} 
        />
        
        <Text style={styles.label}>Mobile Number</Text>
        <TextInput 
          style={styles.input} 
          value={mobile} 
          onChangeText={setMobile} 
          keyboardType="phone-pad" 
        />

        {/* Security */}
        <Text style={styles.sectionTitle}>Security</Text>
        <Text style={styles.label}>Change Password</Text>
        <TextInput style={styles.input} placeholder="Enter new password" secureTextEntry />

        <TouchableOpacity style={[styles.saveBtn, loading && {opacity: 0.7}]} onPress={handleSave} disabled={loading}>
          <Text style={styles.saveBtnText}>{loading ? 'Saving...' : 'Save Changes'}</Text>
        </TouchableOpacity>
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
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  editPhotoBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary,
    padding: spacing.xs,
    borderRadius: radius.round,
    ...shadows.card,
  },
  photoText: {
    marginTop: spacing.sm,
    color: colors.primary,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontSize: 16,
    marginBottom: spacing.lg,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: radius.round,
    alignItems: 'center',
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
    ...shadows.glow,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
