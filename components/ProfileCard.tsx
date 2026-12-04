// ProfileCard.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ItemView, { ContactInfo } from './ItemCard';
import ConfirmModal from './ConfirmModal';
import EditPostModal from './EditPostModal';

interface ProfileCardProps {
  id: string | number;
  title: string;
  type: 'Lost' | 'Found';
  description: string;
  images: string[];
  category?: string;
  city?: string;
  ownerName: string;
  location?: string;
  contact: ContactInfo;
  date?: string;
  reward_offered?: boolean;
  onEdit: (id: string, data: { title: string; description: string; contact: ContactInfo }) => void;
  onDeleteSuccess: (id: string | number) => void;
}

const API_URL = 'http://192.168.100.102:8000';

export default function ProfileCard({
  id,
  title,
  type,
  description,
  images,
  location,
  category,
  city,
  ownerName,
  contact,
  reward_offered,
  date,
  onEdit,
  onDeleteSuccess,
}: ProfileCardProps) {
  const [loadingDelete, setLoadingDelete] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const isDark = useColorScheme() === 'dark';

  const handleDelete = async () => {
    setLoadingDelete(true);
    try {
      const res = await fetch(`${API_URL}/api/posts/${id}/`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      onDeleteSuccess(id);
    } catch (err) {
      console.warn(err);
      alert('Failed to delete post.');
    } finally {
      setLoadingDelete(false);
      setShowConfirm(false);
    }
  };

  const handleSaveEdit = async (data: {
    title: string;
    description: string;
    contact: ContactInfo;
  }) => {
    try {
      // Call your edit API
      const payload = {
        title: data.title,
        description: data.description,
        contact_phone: data.contact.phone || '',
        contact_facebook: data.contact.facebook || '',
        contact_instagram: data.contact.instagram || '',
      };
      const res = await fetch(`${API_URL}/api/posts/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update post');
      onEdit(id, {
        ...data,
        contact: {
          phone: payload.contact_phone,
          facebook: payload.contact_facebook,
          instagram: payload.contact_instagram,
        },
      });
      setShowEditModal(false);
    } catch (err) {
      console.warn(err);
      alert('Failed to save edits.');
    }
  };

  return (
    <View className="mb-3 overflow-hidden rounded-lg bg-white shadow dark:bg-neutral-900">
      {/* Item Content */}
      <ItemView
        id={id}
        title={title}
        type={type}
        description={description}
        images={images}
        category={category}
        city={city}
        location={location}
        ownerName={ownerName}
        contact={contact}
        reward_offered={reward_offered}
        date={date}
      />

      {/* Bottom Buttons */}
      <View className="mb-3 flex-row justify-start gap-3 px-4 dark:bg-neutral-900">
        {/* Edit Button */}
        <TouchableOpacity
          onPress={() => setShowEditModal(true)}
          className="flex-row items-center rounded-full bg-blue-100 px-4 py-2 active:bg-blue-200 dark:bg-blue-900/40">
          <Ionicons name="create-outline" size={18} color="#2563eb" />
          <Text className="ml-2 text-sm font-semibold text-blue-700 dark:text-blue-300">Edit</Text>
        </TouchableOpacity>

        {/* Delete Button */}
        <TouchableOpacity
          onPress={() => setShowConfirm(true)}
          className="flex-row items-center rounded-full bg-red-100 px-4 py-2 active:bg-red-200 dark:bg-red-900/40">
          <Ionicons name="trash-outline" size={18} color="#dc2626" />
          <Text className="ml-2 text-sm font-semibold text-red-600 dark:text-red-300">Delete</Text>
        </TouchableOpacity>
      </View>

      {/* Confirm Delete Modal */}
      <ConfirmModal
        visible={showConfirm}
        title="Delete Post?"
        loadingDelete={loadingDelete}
        message="Are you sure you want to delete this post? This action cannot be undone."
        onConfirm={handleDelete}
        onCancel={() => setShowConfirm(false)}
      />

      {/* Edit Post Modal */}
      <EditPostModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSave={handleSaveEdit}
        initialTitle={title}
        initialDescription={description}
        initialContact={contact}
      />
    </View>
  );
}
