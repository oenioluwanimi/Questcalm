import portrait from '@/assets/images/mojisola-adebimpe-oladele.jpg';
import anepcoLogo from '@/assets/brand/anepco-logo.png';

/**
 * Lead therapist profile. Only confirmed facts belong here — every line below
 * comes from the brief supplied by Quest Calm Therapy.
 */
export const therapist = {
  name: 'Mojisola Adebimpe Oladele',
  firstName: 'Mojisola',
  slug: 'mojisola-adebimpe-oladele',
  role: 'Lead Counselor',
  credential: 'Certified Professional Counselor/Therapist',
  organisation: 'Quest Calm Therapy',
  membership: {
    /** Spelled as on the organisation's own logo. */
    name: 'Africa Network of Professional Counselors',
    abbreviation: 'ANEPCO',
    /** Supplied by Quest Calm; cropped and masked to its circle, otherwise unaltered. */
    logo: anepcoLogo,
    logoAlt: 'Africa Network of Professional Counselors (ANEPCO) logo',
  },
  specialisms: [
    'Addiction recovery',
    'Trauma therapy',
    'Grief counselling',
    'Mental health support',
  ],
  experience: [
    'Training church counsellors',
    'Leading workshops on stress management',
    'Leading workshops on resilience',
  ],
  summary:
    'Mojisola Adebimpe Oladele is a Certified Professional Counselor/Therapist and Lead Counselor at Quest Calm Therapy. A member of the Africa Network of Professional Counselors (ANEPCO), she specialises in addiction recovery, trauma therapy, grief counselling and mental health support.',
  practice:
    'With experience in training church counsellors and leading workshops on stress management and resilience, Mojisola helps individuals of all ages achieve emotional wellbeing through self-discovery and personal growth.',
  portrait,
  portraitAlt:
    'Portrait of Mojisola Adebimpe Oladele, Lead Counselor at Quest Calm Therapy, smiling warmly in a rose and gold brocade dress against a dark studio background.',
} as const;
