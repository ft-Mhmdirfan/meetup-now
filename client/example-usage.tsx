import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from './components/Avatar';

export function ProfileScreen() {
  const [profileImage, setProfileImage] = useState<string>('');

  return (
    <View style={{ padding: 20, alignItems: 'center' }}>
      {/* Editable avatar - user can tap to select from gallery */}
      <Avatar
        size={120}
        imageUri={profileImage}
        onImageChange={setProfileImage}
        editable={true}
        showCheckmark={false}
      />
      
      {/* Read-only avatar with custom image */}
      <Avatar
        size={60}
        imageUri={profileImage}
        editable={false}
      />
      
      {/* Default avatar (fallback when no custom image) */}
      <Avatar
        size={48}
        avatarIndex={0}
        editable={false}
      />
    </View>
  );
}