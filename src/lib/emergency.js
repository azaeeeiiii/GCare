// src/lib/emergency.js
// Priority path: runs BEFORE guides, hotline matching and the AI. No network needed.
import { HOTLINES, findHotlines } from './hotlines';

// Deliberately about people in danger NOW, not general questions
// (so "How do I report a fire?" does not trigger it).
const EMERGENCY = new RegExp(
  [
    'may sunog', 'nasusunog', 'nasunog (ang|na)', 'sunog (dito|sa|po)', 'on fire', 'house fire', 'building (is )?on fire',
    'nalulunod', 'nalunod', 'drowning', 'lunod',
    'trapped', 'na-?trap', 'naipit', 'nakulong', 'stuck inside',
    'binabaha na', 'rising water', 'tumataas ang tubig',
    'saklolo', 'tulong', 'help me', 'need help', 'please help',
    'heart attack', 'inatake', 'hindi makahinga', "can'?t breathe", 'cannot breathe',
    'bleeding', 'dumudugo', 'nawalan ng malay', 'unconscious', 'seizure', 'inaatake',
    'may baril', 'may nagnanakaw', 'hostage', 'ni-?rape', 'being attacked', 'sinasaktan ako',
    'lindol (ngayon|na)', 'earthquake (now|right now)', 'guho', 'landslide (now|right now)',
    'live wire', 'naka-?kuryente', 'electrocuted', 'gas leak',
  ].join('|'),
  'i',
);

export const isEmergency = (text) => EMERGENCY.test(String(text || ''));

// 911 always first, then the most relevant hotlines for what they typed.
export function buildEmergencyHotlines(text) {
  const matched = findHotlines(text);
  const groups = matched ? matched.groups : [{ label: 'Emergency', items: HOTLINES.filter((h) => h.group === 'Emergency') }];
  return {
    title: 'Call for help now:',
    groups: [
      { label: 'Call first', items: [{ name: 'National Emergency Hotline', numbers: ['911'] }] },
      ...groups,
    ],
  };
}
