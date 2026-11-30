# Submission: onqqr

Учебное задание: [Командный проект и интервью](https://github.com/rolling-scopes-school/tasks/blob/master/fullstack-engineering/tasks/team-project-interview/README.md).

## Участники

| Роль | GitHub | Имя |
|------|--------|-----|
| Кандидат | [onqqr](https://github.com/onqqr) | Pavel Hetsman |
| Напарник | [kravchuk-st](https://github.com/kravchuk-st) | Stanislav Kravchuk |

## О приложении

**implant.shop** - небольшой онлайн-магазин кибер-имплантов.

Юзер может:
- открыть стартовую страницу "О нас" (описание проекта и команда);
- смотреть каталог товаров (данные из JSON в репо);
- добавлять и удалять товары из корзины;
- видеть общую стоимость;
- оформить заказ и применить промокод (`NEURAL10` — скидка 10%);
- вернуться к корзине после перезагрузки страницы (`localStorage`).

Стек: Angular 22, TypeScript, Tailwind CSS, Vitest, деплой на GitHub Pages.

## Мой вклад

Я отвечал за frontend-часть магазина:

1. **Каркас приложения** - Angular-проект, роутинг (`about` / `catalog` / `cart` / `checkout`), layout и шапка.
2. **Страница «О нас»** - описание приложения и представление участников с вкладом каждого.
3. **Каталог** - список товаров, карточки, работа с данными через сервис.
4. **Корзина** - добавление/удаление, отображение позиций и итоговой суммы.
5. **Бизнес-логика** — чистые функции в `src/app/core/cart/cart.logic.ts`
   (`addToCart`, `removeFromCart`, `calcTotal`, `applyPromo`) - удобно покрывать unit-тестами на live coding.
6. **Checkout** — оформление заказа и промокод.
7. **UI** — cold-cyan terminal-стиль на Tailwind.
8. **Persist** — сохранение корзины в `localStorage`.


## Ссылки

| Что | URL |
|-----|-----|
| Deploy | https://kravchuk-st.github.io/team-store/ |
| Репозиторий | https://github.com/kravchuk-st/team-store |
| Доска задач | https://trello.com/b/AgmiJRsM/cybershop|
| Мое интервью (onqqr) | https://youtu.be/JMIYsPEhZ_M |


## Как проверить приложение

```bash
npm ci
npm start    # http://localhost:4200/
npm test