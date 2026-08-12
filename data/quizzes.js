// تجميع بنوك الأسئلة: التشخيصي + القبلية + نقاط التفتيش
// أضف وحدة جديدة: استورد UN_QUIZZES و UN_DIAG من data/unitN.js وادمجها هنا بنفس النمط.
import { U1_QUIZZES, U1_DIAG } from './unit1.js';
import { U2_QUIZZES, U2_DIAG } from './unit2.js';
import { U3_QUIZZES, U3_DIAG } from './unit3.js';
import { U4_QUIZZES, U4_DIAG } from './unit4.js';
import { U5_QUIZZES, U5_DIAG } from './unit5.js';
import { U6_QUIZZES, U6_DIAG } from './unit6.js';
import { U7_QUIZZES, U7_DIAG } from './unit7.js';

export const QUIZZES = {
  ...U1_QUIZZES,
  ...U2_QUIZZES,
  ...U3_QUIZZES,
  ...U4_QUIZZES,
  ...U5_QUIZZES,
  ...U6_QUIZZES,
  ...U7_QUIZZES,
  diag: {
    title: 'الاختبار التشخيصي الشامل',
    questions: [
      ...U1_DIAG, ...U2_DIAG, ...U3_DIAG,
      ...U4_DIAG, ...U5_DIAG, ...U6_DIAG, ...U7_DIAG,
    ],
  },
};
