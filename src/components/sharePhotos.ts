import type { ImageSourcePropType } from 'react-native';

/**
 * Built-in backgrounds for a shared workout, for people who'd rather not use their own photo.
 * Black-and-white gym photos without people from Pexels (free to use in an app, no credit required), cropped to 9:16
 * at 1080×1920 (the size of the shared image, so they stay sharp). Sources (pexels.com/photo/<id>): 1552252, 27810163, 260352, 16513597, 4164763, 7209145, 9545907.
 */
export const SHARE_PHOTOS: ImageSourcePropType[] = [
  require('../../assets/share/gym-1.jpg'),
  require('../../assets/share/gym-2.jpg'),
  require('../../assets/share/gym-3.jpg'),
  require('../../assets/share/gym-4.jpg'),
  require('../../assets/share/gym-5.jpg'),
  require('../../assets/share/gym-6.jpg'),
  require('../../assets/share/gym-7.jpg'),
];
