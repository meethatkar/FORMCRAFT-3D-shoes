import React from 'react';
import { StaggeredMenu } from './StaggeredMenu';

const MENU_ITEMS = [
  { label: 'Home', ariaLabel: 'Go to home section', link: '#hero' },
  { label: 'Customizer', ariaLabel: 'Open 3D studio customizer', link: '#customizer' },
  { label: 'Craftsmanship', ariaLabel: 'View materials and craftsmanship', link: '#craftsmanship' },
  { label: 'Explore', ariaLabel: 'Explore shoe silhouettes', link: '#explore' },
  { label: 'Contact', ariaLabel: 'Contact developer', link: '#contact-developer' },
];

const SOCIAL_ITEMS = [
  { label: 'GitHub', link: 'https://github.com/meethatkar' },
  { label: 'Gmail', link: 'mailto:motiongrid.digital@gmail.com' },
  { label: 'WhatsApp', link: 'https://wa.me/918355959889' },
];

export function Header() {
  return (
    <StaggeredMenu
      position="right"
      isFixed={true}
      items={MENU_ITEMS}
      socialItems={SOCIAL_ITEMS}
      displaySocials={true}
      displayItemNumbering={true}
      menuButtonColor="#171717"
      openMenuButtonColor="#171717"
      changeMenuColorOnOpen={true}
      colors={['#ECEAE4', '#FF5A1F']}
      logoUrl="./logo.png"
      accentColor="#FF5A1F"
    />
  );
}
