import type {
  ITutorialSection,
  ITutorialSectionPlain,
} from "@/types/TutorialSection.interface";
import {
  KeyRound,
  Menu,
  Receipt,
  Send,
  User,
  Wallet,
} from "lucide-react";

export const tutorialResource: ITutorialSection[] = [
  {
    id: "open-bot",
    title: (isLangEn: boolean) =>
      isLangEn ? "Open the Telegram bot" : "Відкрийте Telegram-бота",
    description: (isLangEn: boolean) =>
      isLangEn
        ? "You can open the bot directly from the website in just two clicks. This only needs to be done once unless you remove the chat from Telegram."
        : "Ви можете відкрити бота прямо з сайту всього за два кліки. Це потрібно зробити лише один раз, якщо ви не видалите чат із Telegram.",
    blocks: [
      {
        title: (isLangEn: boolean) =>
          isLangEn ? "Open the navigation menu" : "Відкрийте меню навігації",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "Click the menu button in the top-left corner of the website to reveal the navigation panel."
            : "Натисніть кнопку меню у верхньому лівому куті сайту, щоб відкрити панель навігації.",
        icon: Menu,
      },
      {
        title: (isLangEn: boolean) =>
          isLangEn ? 'Click "Open Bot"' : "Натисніть «Відкрити бота»",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "Selecting this option opens your Telegram bot conversation automatically."
            : "Після вибору цієї опції чат із Telegram-ботом відкриється автоматично.",
        icon: Send,
      },
    ],
    tip: (isLangEn: boolean) =>
      isLangEn
        ? "Keep the chat pinned in Telegram if you use the bot frequently. It saves you from searching for it every time."
        : "Якщо ви часто користуєтеся ботом, закріпіть чат у Telegram. Так вам не доведеться щоразу шукати його.",
  },
  {
    id: "username",
    title: (isLangEn: boolean) =>
      isLangEn ? "Find your username" : "Знайдіть ваше ім'я користувача",
    description: (isLangEn: boolean) =>
      isLangEn
        ? "You can find your username in your profile page."
        : "Ви можите знайти своє ім'я користувача на сторінці профілю.",
    blocks: [
      {
        title: (isLangEn: boolean) =>
          isLangEn ? "Profile page" : "Сторінка профілю",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "Copy your username in the profile page."
            : "Скопіюйте своє ім'я користувача на сторінці профілю.",
        icon: User,
      },
    ],
  },
  {
    id: "connect-bot",
    title: (isLangEn: boolean) =>
      isLangEn ? "Connect your account" : "Підключіть свій акаунт",
    description: (isLangEn: boolean) =>
      isLangEn
        ? "Link Telegram from the bot using a URL while signed in to the website."
        : "Підключіть Telegram через посилання від бота, увійшовши на сайт.",
    blocks: [
      {
        title: (isLangEn: boolean) =>
          isLangEn
            ? "Enter your website username"
            : "Введіть ім’я користувача сайту",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "In the Telegram bot, send the username associated with your account."
            : "Надішліть у Telegram-боті ім’я користувача, пов’язане з вашим акаунтом.",
        icon: User,
      },
      {
        title: (isLangEn: boolean) =>
          isLangEn
            ? "Open the authentication link"
            : "Відкрийте посилання для входу",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "Follow the URL sent by the bot. Sign in to the website first if prompted."
            : "Перейдіть за URL від бота. Якщо з’явиться запит, спочатку увійдіть на сайт.",
        icon: KeyRound,
      },
    ],
  },
  {
    id: "make-transaction",
    title: (isLangEn: boolean) =>
      isLangEn ? "Make a transaction" : "Створіть транзакцію",
    description: (isLangEn: boolean) =>
      isLangEn
        ? "The Telegram bot lets you record incomes and payments without opening the website, making it much faster to keep your budget up to date."
        : "Telegram-бот дозволяє додавати доходи та витрати без відкриття сайту, що значно пришвидшує ведення бюджету.",
    blocks: [
      {
        title: (isLangEn: boolean) =>
          isLangEn ? "Choose the transaction type" : "Виберіть тип транзакції",
        description: (isLangEn: boolean) =>
          isLangEn
            ? 'Select either "New Income" or "New Payment" to begin.'
            : "Виберіть «Новий дохід» або «Нова витрата», щоб розпочати.",
        icon: Wallet,
      },
      {
        title: (isLangEn: boolean) =>
          isLangEn
            ? "Fill in the transaction details"
            : "Заповніть дані транзакції",
        description: (isLangEn: boolean) =>
          isLangEn
            ? "Choose a category, enter the amount, then select the transaction date or use today's date."
            : "Виберіть категорію, введіть суму, а потім вкажіть дату транзакції або залиште сьогоднішню.",
        icon: Receipt,
      },
    ],
  },
];

export function getTutorialSection(
  index: number,
  isLangEn: boolean
): ITutorialSectionPlain {
  const sectionPlain = tutorialResource[index];
  const data: ITutorialSectionPlain = {
    id: sectionPlain.id,
    title: sectionPlain.title(isLangEn),
    blocks: [],
  };

  if (sectionPlain.tip) data.tip = sectionPlain.tip(isLangEn);
  if (sectionPlain.description)
    data.description = sectionPlain.description(isLangEn);

  data.title = sectionPlain.title(isLangEn);
  data.id = sectionPlain.id;

  sectionPlain.blocks.map((block, i) => {
    const description = block.description(isLangEn);
    const title = block.title(isLangEn);

    data.blocks[i] = {
      icon: block.icon,
      title,
      description,
    };
  });

  return data;
}
