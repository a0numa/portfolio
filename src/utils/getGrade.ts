export function getGrade(birthdate: string): string {
  const birth = new Date(birthdate);
  const today = new Date();

  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1; // Months are zero-based
  const fiscalYear = currentMonth >= 4 ? currentYear : currentYear - 1; //年度

  const birthYear = birth.getFullYear();
  const birthMonth = birth.getMonth() + 1;
  const birthDay = birth.getDate();

  const isEarlyBron = birthMonth < 4 || (birthMonth === 4 && birthDay === 1);
  const entryYear = birthYear + 18 + (isEarlyBron ? -1 : 0);

  // 学年計算
  const grade = fiscalYear - entryYear + 1;

  // 表示
  if (grade < 1) return "高校生";
  if (grade <= 4) return `大学${grade}年生`;
  if (grade <= 6) return `大学院${grade - 4}年生`;
  return "社会人";
}
