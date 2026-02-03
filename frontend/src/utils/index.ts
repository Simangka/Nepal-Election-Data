import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const states = [
  { id: 1, name: 'कोशी प्रदेश', name_en: 'Koshi Province' },
  { id: 2, name: 'मधेश प्रदेश', name_en: 'Madhesh Province' },
  { id: 3, name: 'बागमती प्रदेश', name_en: 'Bagmati Province' },
  { id: 4, name: 'गण्डकी प्रदेश', name_en: 'Gandaki Province' },
  { id: 5, name: 'लुम्बिनी प्रदेश', name_en: 'Lumbini Province' },
  { id: 6, name: 'कर्णाली प्रदेश', name_en: 'Karnali Province' },
  { id: 7, name: 'सुदूरपश्चिम प्रदेश', name_en: 'Sudurpashchim Province' },
]

export const getPartyColor = (party: string): string => {
  const colors: Record<string, string> = {
    'नेपाल कम्युनिष्ट पार्टी (एकीकृत मार्क्सवादी लेनिनवादी)': '#DC143C',
    'नेपाली काँग्रेस': '#0066CC',
    'नेपाली कम्युनिष्ट पार्टी': '#FF0000',
    'राष्ट्रिय स्वतन्त्र पार्टी': '#FFD700',
    'नेपाल कम्युनिस्ट पार्टी (माओवादी)': '#CC0000',
    'राष्ट्रिय प्रजातन्त्र पार्टी': '#008000',
    'नेपाल मजदुर किसान पार्टी': '#FFA500',
    'राष्ट्रिय जनमोर्चा': '#800080',
    'स्वतन्त्र': '#808080',
    'प्रगतिशील लोकतान्त्रिक पार्टी': '#00CED1',
    'मितेरी पार्टी नेपाल': '#FF69B4',
    'उज्यालो नेपाल पार्टी': '#FFFF00',
  }
  return colors[party] || '#888888'
}

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    'won': 'bg-green-500',
    'leading': 'bg-blue-500',
    'lost': 'bg-red-500',
    'counting': 'bg-yellow-500',
  }
  return colors[status] || 'bg-gray-500'
}

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('ne-NP').format(num)
}

// Check if a hex color is light (returns true if light, false if dark)
export const isLightColor = (hexColor: string): boolean => {
  // Remove # if present
  const hex = hexColor.replace('#', '');
  
  // Parse RGB values
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Calculate relative luminance using YIQ formula
  // https://en.wikipedia.org/wiki/YIQ
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  
  // Return true if color is light (YIQ >= 128)
  return yiq >= 150;
}

// Get appropriate text color for a background color
export const getContrastTextColor = (bgColor: string): string => {
  return isLightColor(bgColor) ? '#1f2937' : '#ffffff'; // dark gray for light bg, white for dark bg
}
