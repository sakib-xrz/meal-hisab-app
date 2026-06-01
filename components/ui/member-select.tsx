import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import type { Member } from "@/lib/api/types";

type MemberSelectProps = {
  value: string;
  onChange: (memberId: string) => void;
  onBlur?: () => void;
  members: Member[];
  search: string;
  onSearchChange: (text: string) => void;
  isLoading?: boolean;
  error?: string;
  placeholder?: string;
  onDropdownOpenChange?: (open: boolean) => void;
};

const DROPDOWN_MAX_HEIGHT = 220;

export function MemberSelect({
  value,
  onChange,
  onBlur,
  members,
  search,
  onSearchChange,
  isLoading,
  error,
  placeholder = "Search by name",
  onDropdownOpenChange,
}: MemberSelectProps) {
  const [open, setOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const hasSelection = Boolean(value);
  const pickerOpen = open && !hasSelection;

  const setPickerOpen = (next: boolean) => {
    if (open === next) return;
    setOpen(next);
    onDropdownOpenChange?.(next);
  };

  const openPicker = () => {
    setPickerOpen(true);
  };

  const closePicker = () => {
    setPickerOpen(false);
    onBlur?.();
  };

  useEffect(() => {
    if (!value) {
      setSelectedMember(null);
      return;
    }
    const found = members.find((m) => m.id === value);
    if (found) setSelectedMember(found);
  }, [value, members]);

  const handleSelect = (member: Member) => {
    setSelectedMember(member);
    onChange(member.id);
    onSearchChange("");
    setPickerOpen(false);
    onBlur?.();
  };

  const handleClear = () => {
    onChange("");
    setSelectedMember(null);
    onSearchChange("");
    setPickerOpen(false);
  };

  const handleInputBlur = () => {
    setTimeout(() => setPickerOpen(false), 200);
  };

  const showDropdown = pickerOpen && (isLoading || members.length > 0);

  return (
    <View className="relative z-10">
      {hasSelection && selectedMember ? (
        <View>
          <View className="flex-row items-center rounded-xl border border-primary/20 bg-primary-soft/40 px-3 py-2.5">
            <Avatar
              uri={selectedMember.avatarUrl}
              name={selectedMember.fullName}
              size="sm"
              className="mr-2.5"
            />
            <View className="flex-1">
              <Text
                className="font-sans text-sm font-semibold text-foreground"
                numberOfLines={1}
              >
                {selectedMember.fullName}
              </Text>
              <Text className="font-sans text-xs text-muted" numberOfLines={1}>
                {selectedMember.phone ?? "No phone"}
              </Text>
            </View>
            <Pressable
              onPress={handleClear}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Clear buyer"
            >
              <MaterialIcons name="close" size={20} color="#64706d" />
            </Pressable>
          </View>
          {error ? (
            <Text className="mt-1.5 font-sans text-sm text-danger">{error}</Text>
          ) : null}
        </View>
      ) : null}

      {!hasSelection ? (
        <View>
          <Input
            placeholder={placeholder}
            value={search}
            onChangeText={onSearchChange}
            onFocus={openPicker}
            onBlur={handleInputBlur}
            leftIcon="search"
            error={error}
            showSoftInputOnFocus
          />

          {showDropdown ? (
            <View style={styles.dropdown}>
              {isLoading ? (
                <View style={styles.loading}>
                  <ActivityIndicator color="#0b4f4a" />
                </View>
              ) : (
                <ScrollView
                  style={styles.list}
                  keyboardShouldPersistTaps="always"
                  nestedScrollEnabled
                  showsVerticalScrollIndicator
                  bounces
                >
                  {members.map((member) => (
                    <Pressable
                      key={member.id}
                      onPress={() => handleSelect(member)}
                      className="flex-row items-center border-b border-border/60 px-3.5 py-3 active:bg-surface-muted"
                    >
                      <Avatar
                        uri={member.avatarUrl}
                        name={member.fullName}
                        size="sm"
                        className="mr-3"
                      />
                      <View className="min-w-0 flex-1">
                        <View className="mb-0.5 flex-row items-center gap-2">
                          <Text
                            className="flex-1 font-sans text-sm font-semibold text-foreground"
                            numberOfLines={1}
                          >
                            {member.fullName}
                          </Text>
                          <Badge
                            label={member.roleKey}
                            variant="muted"
                            pill
                          />
                        </View>
                        <Text className="font-sans text-xs text-muted">
                          {member.phone ?? "No phone"}
                        </Text>
                      </View>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
            </View>
          ) : null}

          {pickerOpen && !isLoading && members.length === 0 ? (
            <Text className="mt-1.5 font-sans text-sm text-muted">
              {search.trim() ? "No members found" : "Type to search members"}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  dropdown: {
    marginTop: 4,
    height: DROPDOWN_MAX_HEIGHT,
    overflow: "hidden",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#dbe5dc",
    backgroundColor: "#ffffff",
    shadowColor: "#0a1210",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 8,
  },
  list: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
