export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Frequently asked questions. Answers deliberately avoid details that are not
 * yet confirmed (fees, session lengths, online availability) and point people
 * to an enquiry instead.
 */
export const faqs: FaqItem[] = [
  {
    question: 'How do I know if counselling is right for me?',
    answer:
      'You don’t need to be in crisis to benefit from counselling. If something is weighing on you, such as a loss, a habit you can’t break, painful memories, constant stress or a feeling that you’ve lost your way, talking with a professional counsellor can help you make sense of it and find a steadier path forward.',
  },
  {
    question: 'Is what I share confidential?',
    answer:
      'Yes. Confidentiality is at the heart of professional counselling. Your counsellor will explain how your information is protected, and the rare circumstances in which it may need to be shared, such as a serious risk of harm, before your sessions begin.',
  },
  {
    question: 'What happens when I first get in touch?',
    answer:
      'Send a short enquiry with your preferred way to be contacted. Quest Calm will respond to arrange an initial conversation, answer your questions and talk through how counselling could support you. You never need to share your full story in a form.',
  },
  {
    question: 'Who does Quest Calm work with?',
    answer:
      'Quest Calm supports people of all ages, couples and families, with particular experience in addiction recovery, trauma, grief and emotional wellbeing. Workshops on stress management and resilience, and training for church counsellors, are also available for groups and organisations.',
  },
  {
    question: 'Can I enquire on behalf of someone else?',
    answer:
      'Yes. Many people first reach out for a family member, friend or member of their congregation. The enquiry form lets you say who the support is for, and we can talk about the best next step together.',
  },
  {
    question: 'Is this an emergency service?',
    answer:
      'No. Quest Calm Therapy is not an emergency or crisis service. If you or someone else is in immediate danger, or you are thinking about ending your life, please contact your local emergency services or go to the nearest hospital emergency department straight away.',
  },
];
