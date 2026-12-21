import { Student } from '../types/student';

export type BadgeTier = 'gold' | 'silver' | 'bronze' | 'special';

export interface EarnedAchievementBadge {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  tier: BadgeTier;
}

export interface GameEndBadgeParams {
  isMultiplayer: boolean;
  reason?: string;
  score: number;
  livesLeft?: number;
  streak?: number;
  winnerScore?: number;
  runnerUpScore?: number;
}

export interface GradeStatsBadgeParams {
  totalCorrect: number;
  totalWrong: number;
  accuracy: number;
  wins: number;
  activeTopicsCount: number;
  studentsCount?: number;
}

export function evaluateGameResultBadges(params: GameEndBadgeParams): EarnedAchievementBadge[] {
  const badges: EarnedAchievementBadge[] = [];

  if (params.isMultiplayer) {
    const winScore = params.winnerScore ?? params.score ?? 0;
    const gap = winScore - (params.runnerUpScore ?? 0);

    badges.push({
      id: 'mp-champion',
      title: 'Kürsü Şampiyonu',
      subtitle: `${winScore} puanla 1. oldu`,
      emoji: '🏆',
      tier: 'gold',
    });

    if (gap >= 4) {
      badges.push({
        id: 'mp-dominant',
        title: 'Üstün Performans',
        subtitle: `${gap} puan farkla zafer`,
        emoji: '⚡',
        tier: 'special',
      });
    } else if (winScore > 0) {
      badges.push({
        id: 'mp-close-race',
        title: 'Nefes Kesen Yarış',
        subtitle: 'Harika sınıf rekabeti',
        emoji: '🔥',
        tier: 'silver',
      });
    }

    badges.push({
      id: 'mp-teamwork',
      title: 'Takım Ruhu',
      subtitle: 'Birlikte öğrenme gücü',
      emoji: '🤝',
      tier: 'bronze',
    });

    return badges.slice(0, 3);
  }

  // Single player mode
  if (params.reason === 'puan') {
    if ((params.livesLeft ?? 0) >= 3) {
      badges.push({
        id: 'sp-flawless',
        title: 'Kusursuz Zafer',
        subtitle: 'Hiç can kaybetmedin',
        emoji: '👑',
        tier: 'gold',
      });
    } else if ((params.livesLeft ?? 0) === 2) {
      badges.push({
        id: 'sp-sharp',
        title: 'Keskin Zeka',
        subtitle: 'Yüksek odaklanma',
        emoji: '⚡',
        tier: 'silver',
      });
    }

    badges.push({
      id: 'sp-champion',
      title: 'Altın Şampiyon',
      subtitle: `${params.score} puanla tamamladın`,
      emoji: '🏆',
      tier: 'gold',
    });

    if ((params.streak ?? 0) >= 2) {
      badges.push({
        id: 'sp-streak',
        title: 'Seri Yıldızı',
        subtitle: `${params.streak} oyunluk seri`,
        emoji: '🔥',
        tier: 'special',
      });
    } else if (badges.length < 3) {
      badges.push({
        id: 'sp-star',
        title: 'Parlayan Yıldız',
        subtitle: 'Harika bir performans',
        emoji: '🌟',
        tier: 'bronze',
      });
    }
  } else {
    if (params.score >= 7) {
      badges.push({
        id: 'sp-almost',
        title: 'Azim Madalyası',
        subtitle: `${params.score} doğru ile çok yaklaştın`,
        emoji: '💪',
        tier: 'silver',
      });
    } else if (params.score >= 4) {
      badges.push({
        id: 'sp-explorer',
        title: 'Cesur Kaşif',
        subtitle: `${params.score} doğru cevap`,
        emoji: '🌟',
        tier: 'bronze',
      });
    } else {
      badges.push({
        id: 'sp-persistent',
        title: 'Yılmayan Öğrenci',
        subtitle: 'Denemeye devam et!',
        emoji: '🚀',
        tier: 'bronze',
      });
    }
  }

  return badges.slice(0, 3);
}

export function evaluateGradeStatsBadges(params: GradeStatsBadgeParams): EarnedAchievementBadge[] {
  const badges: EarnedAchievementBadge[] = [];
  const totalSolved = params.totalCorrect + params.totalWrong;

  if (totalSolved >= 10 && params.accuracy >= 90) {
    badges.push({
      id: 'grade-gold-acc',
      title: 'Altın Başarı',
      subtitle: `%${params.accuracy} doğruluk`,
      emoji: '🏆',
      tier: 'gold',
    });
  } else if (totalSolved >= 10 && params.accuracy >= 75) {
    badges.push({
      id: 'grade-silver-acc',
      title: 'Parlayan Sınıf',
      subtitle: `%${params.accuracy} başarı`,
      emoji: '🌟',
      tier: 'silver',
    });
  }

  if (params.totalCorrect >= 200) {
    badges.push({
      id: 'grade-master-solver',
      title: 'Süper Çözücü',
      subtitle: `${params.totalCorrect} doğru cevap`,
      emoji: '💎',
      tier: 'special',
    });
  } else if (params.totalCorrect >= 50) {
    badges.push({
      id: 'grade-hunter',
      title: 'Bilgi Avcısı',
      subtitle: `${params.totalCorrect} doğru cevap`,
      emoji: '🎯',
      tier: 'gold',
    });
  } else if (params.totalCorrect >= 10) {
    badges.push({
      id: 'grade-starter',
      title: 'Güçlü Başlangıç',
      subtitle: `${params.totalCorrect} doğru cevap`,
      emoji: '🚀',
      tier: 'bronze',
    });
  }

  if (params.wins >= 10) {
    badges.push({
      id: 'grade-win-club',
      title: 'Şampiyonlar Kulübü',
      subtitle: `${params.wins} galibiyet`,
      emoji: '👑',
      tier: 'gold',
    });
  } else if (params.wins >= 3) {
    badges.push({
      id: 'grade-win-streak',
      title: 'Zafer Serisi',
      subtitle: `${params.wins} galibiyet`,
      emoji: '🏅',
      tier: 'silver',
    });
  }

  if (params.activeTopicsCount >= 8) {
    badges.push({
      id: 'grade-topic-master',
      title: 'Konu Kaşifi',
      subtitle: `${params.activeTopicsCount} farklı konu`,
      emoji: '🧭',
      tier: 'special',
    });
  } else if (params.activeTopicsCount >= 3) {
    badges.push({
      id: 'grade-topic-traveler',
      title: 'Meraklı Gezgin',
      subtitle: `${params.activeTopicsCount} konu çalışıldı`,
      emoji: '📘',
      tier: 'bronze',
    });
  }

  return badges.slice(0, 4);
}

export function evaluateStudentAchievementBadges(student: Student): EarnedAchievementBadge[] {
  const badges: EarnedAchievementBadge[] = [];
  const totalCorrect = student.totalCorrect || 0;
  const totalWrong = student.totalWrong || 0;
  const totalQuestions = totalCorrect + totalWrong;
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  const gamesWon = student.gamesWon || 0;
  const attemptedTopics = Object.values(student.topicStats || {}).filter(
    (s) => (s.correct || 0) + (s.wrong || 0) > 0
  ).length;

  if (totalQuestions >= 5 && accuracy === 100) {
    badges.push({
      id: 'stu-perfect',
      title: 'Kusursuz Zeka',
      subtitle: '%100 doğruluk',
      emoji: '💎',
      tier: 'special',
    });
  } else if (totalQuestions >= 5 && accuracy >= 90) {
    badges.push({
      id: 'stu-gold-star',
      title: 'Altın Yıldız',
      subtitle: `%${accuracy} başarı`,
      emoji: '🌟',
      tier: 'gold',
    });
  } else if (totalQuestions >= 5 && accuracy >= 75) {
    badges.push({
      id: 'stu-silver-medal',
      title: 'Başarı Madalyası',
      subtitle: `%${accuracy} başarı`,
      emoji: '🏅',
      tier: 'silver',
    });
  }

  if (totalCorrect >= 100) {
    badges.push({
      id: 'stu-math-master',
      title: 'Matematik Ustası',
      subtitle: `${totalCorrect} doğru`,
      emoji: '👑',
      tier: 'gold',
    });
  } else if (totalCorrect >= 30) {
    badges.push({
      id: 'stu-super-solver',
      title: 'Süper Çözücü',
      subtitle: `${totalCorrect} doğru`,
      emoji: '⚡',
      tier: 'silver',
    });
  } else if (totalCorrect >= 10) {
    badges.push({
      id: 'stu-diligent',
      title: 'Çalışkan Öğrenci',
      subtitle: `${totalCorrect} doğru`,
      emoji: '📘',
      tier: 'bronze',
    });
  }

  if (gamesWon >= 5) {
    badges.push({
      id: 'stu-champ',
      title: 'Oyun Şampiyonu',
      subtitle: `${gamesWon} galibiyet`,
      emoji: '🏆',
      tier: 'gold',
    });
  } else if (gamesWon >= 1) {
    badges.push({
      id: 'stu-first-win',
      title: 'İlk Zafer',
      subtitle: `${gamesWon} galibiyet`,
      emoji: '🥇',
      tier: 'bronze',
    });
  }

  if (attemptedTopics >= 5) {
    badges.push({
      id: 'stu-topic-explorer',
      title: 'Konu Kaşifi',
      subtitle: `${attemptedTopics} konu`,
      emoji: '🧭',
      tier: 'special',
    });
  }

  return badges.slice(0, 4);
}
