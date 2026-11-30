# Submission: kravchuk-st

Учебное задание: [Командный проект и интервью](https://github.com/rolling-scopes-school/tasks/blob/master/fullstack-engineering/tasks/team-project-interview/README.md).

## Участники

| Роль | GitHub | Имя |
|------|--------|-----|
| Кандидат | [kravchuk-st](https://github.com/kravchuk-st) | Stanislav Kravchuk |
| Напарник | [onqqr](https://github.com/onqqr) | Pavel Hetsman |

## О приложении

**CyberShop** - небольшой онлайн-магазин кибер-имплантов.

Пользователь может:
- открыть стартовую страницу «О нас» (описание проекта и команда);
- смотреть каталог товаров (данные из JSON в репозитории), искать и сортировать их;
- добавлять товары в корзину и удалять их;
- видеть общую стоимость;
- оформить заказ и применить промокод (`NEURAL10` - скидка 10%);
- не потерять корзину после перезагрузки страницы (`localStorage`).

Стек: Angular 22, TypeScript, Tailwind CSS, Vitest, деплой на GitHub Pages.

## Мой вклад

1. **JSON с товарами** - каталог из 12 имплантов в `public/data/implants.json` (категории: голова, тело, ноги, чипы).
2. **DTO-контракты** - типы данных каталога в `src/app/core/models` (`ImplantDto`, категории и подписи), на которые опираются сервисы и компоненты.
3. **Чистые функции** - бизнес-логика отдельно от Angular:
   - `src/app/core/cart/cart.logic.ts`: `addToCart`, `removeFromCart`, `clearCart`, `calcTotal`, `applyPromo`, `isValidPromo`;
   - `src/app/pages/catalog/catalog-query.ts`: фильтрация, сортировка и группировка каталога.
4. **Unit-тесты** (Vitest + Angular TestBed) - 13 файлов, 116 тестов: логика, `CartService` (в том числе `localStorage` и повреждённые данные), `ImplantService` (`HttpTestingController`), компоненты и маршруты.
5. **Деплой** - workflow GitHub Actions (тесты → сборка → GitHub Pages), относительные пути к ресурсам для работы на подпути `/team-store/`, `404.html` для переходов по маршрутам.
6. **Доска задач** - Trello: задачи, ответственные и статусы.

## Вклад напарника

[onqqr](https://github.com/onqqr) отвечал за интерфейс приложения: каркас Angular-проекта и роутинг, страницу «О нас», каталог и карточки товаров, корзину, оформление заказа с промокодом, стиль на Tailwind и сохранение корзины в `localStorage`.

## Ссылки

| Что | URL |
|-----|-----|
| Деплой | https://kravchuk-st.github.io/team-store/ |
| Репозиторий | https://github.com/kravchuk-st/team-store |
| Доска задач | https://trello.com/b/AgmiJRsM |
| Моё интервью (кандидат: kravchuk-st) | https://youtu.be/sW_tg5mP-Qk |

## Как проверить приложение

```bash
npm ci
npm start    # http://localhost:4200/
npm test
```
