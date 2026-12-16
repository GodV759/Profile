"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_LANG, LANG_COOKIE, type Lang } from "./lang";


const intro = {
  en: "Hi, I'm Doanh (haladie), a Frontend Web Developer. I have 1.5 years of experience working on a variety of projects, and this is my personal one. My next goal is to become a Fullstack Developer, and further down the road, Cloud.",
  vi: "Xin chào, mình là Doanh (haladie), Frontend Web Developer. Hiện tại mình đã có 1.5 năm kinh nghiệm làm việc với nhiều dự án khác nhau và đây là dự án cá nhân của mình. Mục tiêu tiếp theo của mình là Fullstack Developer và xa hơn là Cloud.",
};

const dictionaries = {
  en: {
    nav: {
      home: "Home",
      about: "About Me",
      blog: "My Blog",
      photos: "My Photos",
      facebook: "My Facebook",
      instagram: "My Insta",
      x: "My X",
      linkedin: "My LinkedIn",
      language: "Change language",
    },
    home: {
      role: "Frontend Developer / FPS Player",
      intro: intro.en,
      snake: "Oh no! Mr. Snake eats my contributions!!!",
      song: "My favorite song!",
      loading3d: "Warming up the engine...",
      dragHint: "Drag to look around, click the glowing dots to explore",
      tapHint: "Tap the glowing dots to explore",
    },
    about: {
      title: "About me",
      subtitle: "A small introduction, big dreams...",
      quote: "I used to think air was free until I bought a bag of chips",
      paragraphs: [
        intro.en,
        "I love tinkering with UI (even though I'm not a designer, hehe!). Animations, visualizers, UI libraries,... because I want to please users as much as I can. I also plan to dig deeper into systems because I enjoy logic.",
        "I don't have many hobbies. I like playing games because they give me thrill, tension, and demand some calculation. I'm also into lifting, because a healthy body that doesn't move is a waste. I love chilly rainy days, putting on my favorite playlist and working on something, so good! (when it's hot, please let me turn on the AC 🙃)",
      ],
      follow: "Follow me to know more about me...",
    },
    garage: {
      hint: {
        about: "Open the doors",
        stack: "Pop the hood",
        projects: "Open the engine lid",
      },
      close: "Close",
      about: {
        title: "About me",
        body: "Frontend developer with 1.5 years of experience, heading towards Fullstack and, one day, Cloud. I love tinkering with UI: animations, visualizers, little details like this car.",
        link: "Read more about me",
      },
      stack: {
        title: "Under the hood",
        body: "The tools that power this site, and most of what I build.",
      },
      projects: {
        title: "What I've built",
        body: "You're looking at one of them: this profile, built with Next.js and Three.js. The rest live on my GitHub.",
        link: "See my GitHub",
      },
    },
    photos: {
      title: "Photos",
      subtitle: "A few random pictures, wandering thoughts...",
    },
  },
  vi: {
    nav: {
      home: "Trang chủ",
      about: "Về mình",
      blog: "Blog",
      photos: "Ảnh",
      facebook: "Facebook",
      instagram: "Instagram",
      x: "X",
      linkedin: "LinkedIn",
      language: "Đổi ngôn ngữ",
    },
    home: {
      role: "Frontend Developer / FPS Player",
      intro: intro.vi,
      snake: "Ôi không! Chú rắn ăn hết contribution của mình rồi!!!",
      song: "Bài hát yêu thích của mình!",
      loading3d: "Đang khởi động máy...",
      dragHint: "Kéo để xoay xe, bấm vào các chấm sáng để khám phá",
      tapHint: "Chạm vào các chấm sáng để khám phá",
    },
    about: {
      title: "Về bản thân",
      subtitle: "Giới thiệu nho nhỏ, ước mơ to to...",
      quote: "Mình đã từng nghĩ không khí là miễn phí cho đến khi mua gói bim bim",
      paragraphs: [
        intro.vi,
        "Mình thích mày mò những thứ về giao diện (dù mình không phải designer hehe!). Đó có thể là những animation, visualizer, UI library,... vì mình phải chiều người dùng nhất có thể mà. Mình còn có ý định tìm hiểu sâu hơn về hệ thống nữa vì mình thích logic.",
        "Sở thích của mình không nhiều. Mình thích chơi game vì nó cho mình cảm nhận được sự hồi hộp, gay cấn và đòi hỏi cả những sự tính toán. Mình còn ham tập tạ vì cơ thể khỏe mạnh mà không vận động thì phí lắm á. Mình thích những ngày mưa se lạnh, bật list nhạc yêu thích rồi làm một việc nào đó, thích cực! (nóng thì thôi, xin được bật điều hòa 🙃)",
      ],
      follow: "Theo dõi mình để biết nhiều hơn về mình nhé...",
    },
    garage: {
      hint: {
        about: "Mở cửa xe",
        stack: "Mở nắp capo",
        projects: "Mở nắp máy",
      },
      close: "Đóng",
      about: {
        title: "Về mình",
        body: "Frontend developer với 1.5 năm kinh nghiệm, đang hướng tới Fullstack và xa hơn là Cloud. Mình thích mày mò giao diện: animation, visualizer, và những chi tiết nho nhỏ như chiếc xe này.",
        link: "Đọc thêm về mình",
      },
      stack: {
        title: "Dưới nắp capo",
        body: "Những công cụ làm nên trang này, và phần lớn những gì mình xây dựng.",
      },
      projects: {
        title: "Những gì mình đã làm",
        body: "Bạn đang xem một trong số đó: trang profile này, làm bằng Next.js và Three.js. Những dự án khác nằm trên GitHub của mình.",
        link: "Xem GitHub của mình",
      },
    },
    photos: {
      title: "Những tấm ảnh",
      subtitle: "Vài bức hình vu vơ, thơ thẩn những suy nghĩ...",
    },
  },
} satisfies Record<Lang, unknown>;

type Dictionary = (typeof dictionaries)["en"];

type I18nContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({
  children,
  initialLang = DEFAULT_LANG,
}: {
  children: React.ReactNode;
  initialLang?: Lang;
}) {
  const [lang, setLangState] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t: dictionaries[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
