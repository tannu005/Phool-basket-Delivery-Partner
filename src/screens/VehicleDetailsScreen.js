import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, FlatList, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { colors, spacing, radius, shadows } from '../theme';
import api from '../utils/api';

const VEHICLE_OPTIONS = ['Bike', 'Scooter', 'EV Bike', 'Cycle', 'Car', 'Van'];

export default function VehicleDetailsScreen({ navigation }) {
  const { user, updateUser } = useContext(AuthContext);
  const [selectedVehicle, setSelectedVehicle] = useState(user?.vehicleType || 'Bike');
  const [isPickerVisible, setPickerVisible] = useState(false);

  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await api.put('/delivery/vehicle', { vehicleType: selectedVehicle });
      if (res.data.success) {
        // Just update the local context display so it's fresh without a full page reload
        updateUser({ vehicleType: selectedVehicle });
        const msg = 'Vehicle details updated successfully!';
        Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Success', msg);
        navigation.goBack();
      }
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to update vehicle details';
      Platform.OS === 'web' ? window.alert(msg) : Alert.alert('Error', msg);
    } finally {
      setLoading(false);
    }
  };

  const renderOption = ({ item }) => (
    <TouchableOpacity 
      style={[styles.optionRow, selectedVehicle === item && styles.optionRowSelected]}
      onPress={() => {
        setSelectedVehicle(item);
        setPickerVisible(false);
      }}
    >
      <Text style={[styles.optionText, selectedVehicle === item && styles.optionTextSelected]}>{item}</Text>
      {selectedVehicle === item && <Ionicons name="checkmark" size={24} color={colors.primary} />}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Vehicle Details</Text>
        <View style={{width: 48}} />
      </View>

      <View style={styles.container}>
        <Text style={styles.label}>Select your active vehicle type:</Text>
        
        <TouchableOpacity 
          style={styles.dropdownButton} 
          onPress={() => setPickerVisible(true)}
        >
          <Text style={styles.dropdownText}>{selectedVehicle}</Text>
          <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.7 }]} onPress={handleSave} disabled={loading}>
          <Text style={styles.saveBtnText}>{loading ? 'Updating...' : 'Update Vehicle'}</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Picker Modal */}
      <Modal visible={isPickerVisible} transparent animationType="slide">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setPickerVisible(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Vehicle</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={VEHICLE_OPTIONS}
              keyExtractor={(item) => item}
              renderItem={renderOption}
            />
          </View>
        </TouchableOpacity>
      </Modal>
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
    padding: spacing.xl,
  },
  label: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  dropdownButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  dropdownText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  saveBtn: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: radius.round,
    alignItems: 'center',
    marginTop: spacing.xxl,
    ...shadows.glow,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.lg,
    maxHeight: '60%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionRowSelected: {
    backgroundColor: colors.background,
  },
  optionText: {
    fontSize: 18,
    color: colors.text,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: 'bold',
  },
});
