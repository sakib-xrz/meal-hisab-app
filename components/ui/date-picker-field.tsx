import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import type { ComponentRef } from "react";
import { useCallback, useMemo, useRef, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/button";
import { Brand, Shadows } from "@/constants/theme";
import {
  formatDisplayDate,
  isValidApiDate,
  parseApiDate,
  todayApiDate,
  toApiDate,
} from "@/lib/utils/dates";

type DatePickerFieldProps = {
  value: string;
  onChange: (apiDate: string) => void;
  onBlur?: () => void;
  error?: string;
  maximumDate?: Date;
  minimumDate?: Date;
};

export function DatePickerField({
  value,
  onChange,
  onBlur,
  error,
  maximumDate,
  minimumDate,
}: DatePickerFieldProps) {
  const sheetRef = useRef<ComponentRef<typeof BottomSheetModal>>(null);
  const [androidVisible, setAndroidVisible] = useState(false);
  const pickerDate = isValidApiDate(value)
    ? parseApiDate(value)
    : parseApiDate(todayApiDate());
  const [iosDraft, setIosDraft] = useState(pickerDate);

  const snapPoints = useMemo(() => ["42%"], []);

  const openPicker = () => {
    setIosDraft(pickerDate);
    if (Platform.OS === "android") {
      setAndroidVisible(true);
    } else {
      sheetRef.current?.present();
    }
  };

  const handleAndroidChange = (event: DateTimePickerEvent, date?: Date) => {
    setAndroidVisible(false);
    onBlur?.();
    if (event.type === "set" && date) {
      onChange(toApiDate(date));
    }
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.4}
        pressBehavior="close"
      />
    ),
    [],
  );

  const confirmIos = () => {
    onChange(toApiDate(iosDraft));
    sheetRef.current?.dismiss();
    onBlur?.();
  };

  const borderClass = error
    ? "border-danger"
    : "border-border";

  return (
    <View>
      <Pressable
        onPress={openPicker}
        accessibilityRole="button"
        accessibilityLabel="Choose date"
        className={`min-h-[52px] flex-row items-center justify-between rounded-xl border bg-surface px-4 active:opacity-80 ${borderClass}`}
      >
        <Text className="font-sans text-base text-foreground">
          {formatDisplayDate(value)}
        </Text>
        <MaterialIcons name="calendar-today" size={20} color="#8b9894" />
      </Pressable>

      {error ? (
        <Text className="mt-1.5 font-sans text-sm text-danger">{error}</Text>
      ) : null}

      {androidVisible ? (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display="default"
          maximumDate={maximumDate}
          minimumDate={minimumDate}
          onChange={handleAndroidChange}
        />
      ) : null}

      {Platform.OS === "ios" ? (
        <BottomSheetModal
          ref={sheetRef}
          snapPoints={snapPoints}
          enablePanDownToClose
          backdropComponent={renderBackdrop}
          onDismiss={onBlur}
          backgroundStyle={{
            backgroundColor: Brand.surface,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            ...Shadows.lg,
          }}
          handleIndicatorStyle={{
            backgroundColor: Brand.border,
            width: 40,
          }}
        >
          <BottomSheetView className="flex-1 px-6 pb-8 pt-2">
            <Text className="mb-2 text-center font-sans text-lg font-bold text-foreground">
              Choose date
            </Text>
            <DateTimePicker
              value={iosDraft}
              mode="date"
              display="spinner"
              maximumDate={maximumDate}
              minimumDate={minimumDate}
              onChange={(_, date) => {
                if (date) setIosDraft(date);
              }}
              style={{ alignSelf: "center" }}
            />
            <Button title="Done" size="lg" onPress={confirmIos} className="mt-4" />
          </BottomSheetView>
        </BottomSheetModal>
      ) : null}
    </View>
  );
}
