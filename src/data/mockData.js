export const mockVacancies = [
  {
    id: 1,
    title: 'Уборка снега на участке',
    description: 'Необходимо убрать снег с территории частного дома площадью 200 кв.м. Снег выпал обильный, нужна срочная уборка. Инструмент предоставляется.',
    shortDescription: 'Уборка снега на участке 200 кв.м. Срочно!',
    price: 5000,
    priceType: 'fixed',
    author: {
      id: 101,
      firstName: 'Александр',
      lastName: 'Смирнов',
      company: 'СнегоУборка Профи',
      avatar: null,
      phone: '+7 (916) 555-12-34',
      email: 'alex@example.com'
    },
    address: 'г. Москва, ул. Ленина, 15',
    datePublished: '2024-01-15',
    dateDeadline: '2024-01-20',
    responsesCount: 12,
    isFavorite: false,
    isPinned: false
  },
  {
    id: 2,
    title: 'Ремонт компьютера на дому',
    description: 'Требуется специалист по ремонту ПК. Компьютер не включается, вероятно проблема с блоком питания или материнской платой. Выезд на дом.',
    shortDescription: 'Диагностика и ремонт ПК на дому',
    price: 1500,
    priceType: 'hourly',
    author: {
      id: 102,
      firstName: 'Елена',
      lastName: 'Козлова',
      avatar: null,
      phone: '+7 (903) 777-88-99',
      email: 'elena@example.com'
    },
    address: 'г. Санкт-Петербург, пр. Невский, 45',
    datePublished: '2024-01-16',
    dateDeadline: '2024-01-22',
    responsesCount: 8,
    isFavorite: false,
    isPinned: false
  },
  {
    id: 3,
    title: 'Помощь в переезде',
    description: 'Нужны руки для погрузки и разгрузки мебели при переезде. Переезд в пределах города. Наличие своего транспорта приветствуется.',
    shortDescription: 'Грузчики для переезда, срочно!',
    price: 3000,
    priceType: 'fixed',
    author: {
      id: 103,
      firstName: 'Дмитрий',
      lastName: 'Волков',
      avatar: null,
      phone: '+7 (921) 444-55-66',
      email: 'dmitry@example.com'
    },
    address: 'г. Казань, ул. Баумана, 10',
    datePublished: '2024-01-14',
    dateDeadline: '2024-01-18',
    responsesCount: 23,
    isFavorite: false,
    isPinned: false
  },
  {
    id: 4,
    title: 'Мойка окон в офисе',
    description: 'Необходимо вымыть окна в офисе площадью 150 кв.м. Окон 8 штук. Работать нужно аккуратно, используя профессиональные средства.',
    shortDescription: 'Мойка окон в офисе, 8 окон',
    price: 4000,
    priceType: 'fixed',
    author: {
      id: 104,
      firstName: 'Мария',
      lastName: 'Иванова',
      avatar: null,
      phone: '+7 (495) 333-22-11',
      email: 'maria@example.com'
    },
    address: 'г. Екатеринбург, ул. Малышева, 51',
    datePublished: '2024-01-17',
    dateDeadline: '2024-01-24',
    responsesCount: 5,
    isFavorite: false,
    isPinned: false
  },
  {
    id: 5,
    title: 'Курьерская доставка',
    description: 'Нужен курьер с личным автомобилем для доставки документов по городу. График гибкий, оплата за каждую доставку.',
    shortDescription: 'Курьер с авто для доставки документов',
    price: 500,
    priceType: 'hourly',
    author: {
      id: 105,
      firstName: 'Сергей',
      lastName: 'Новиков',
      avatar: null,
      phone: '+7 (812) 666-77-88',
      email: 'sergey@example.com'
    },
    address: 'г. Новосибирск, пр. Красный, 20',
    datePublished: '2024-01-16',
    dateDeadline: '2024-01-21',
    responsesCount: 17,
    isFavorite: false,
    isPinned: false
  }
]

export const generateMockVacancies = (count = 20) => {
  const vacancies = []
  for (let i = 1; i <= count; i++) {
    vacancies.push({
      ...mockVacancies[i % mockVacancies.length],
      id: 1000 + i,
      title: `${mockVacancies[i % mockVacancies.length].title} ${i}`,
      responsesCount: Math.floor(Math.random() * 50)
    })
  }
  return vacancies
}