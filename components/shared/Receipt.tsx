import React from 'react';
import QRCode from 'react-qr-code';

interface ReceiptProps {
  order: {
    id: number;
    orderNumber: string;
    publicToken: string; // Новый проп
    createdAt: Date;
    service: string;
    price: number;
    client: {
      name: string;
      phone: string;
    };
  };
}

// Используем forwardRef, так как react-to-print требует доступа к DOM узлу
export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ order }, ref) => {
  return (
    <div ref={ref} className="p-8 bg-white text-black max-w-[80mm] mx-auto print:max-w-full">
      {/* Заголовок */}
      <div className="text-center mb-6 border-b pb-4 border-black">
        <h1 className="font-bold text-xl uppercase mb-1">Мастерская</h1>
        <p className="text-xs">Ремонт и реставрация обуви</p>
        <p className="text-xs mt-1">Тел: +7 (999) 000-00-00</p>
      </div>

      {/* Информация о заказе */}
      <div className="mb-6">
        <div className="flex justify-between items-baseline mb-2">
          <span className="text-xs font-bold">ЗАКАЗ №</span>
          <span className="text-xl font-black">{order.orderNumber}</span>
        </div>
        <p className="text-xs mb-1">
          Дата: {new Date(order.createdAt).toLocaleDateString('ru-RU')} {new Date(order.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
        </p>
        <p className="text-xs">
          Клиент: {order.client.name}
        </p>
        <p className="text-xs">
          Телефон: {order.client.phone}
        </p>
      </div>

      {/* Услуги */}
      <div className="mb-6 border-t border-b border-black py-2 border-dashed">
        <div className="flex justify-between text-sm mb-1">
          <span className="font-bold">{order.service}</span>
        </div>
      </div>

      {/* Итого */}
      <div className="flex justify-between items-center mb-8">
        <span className="font-bold text-lg">ИТОГО:</span>
        <span className="font-bold text-xl">{order.price.toLocaleString()} ₽</span>
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center justify-center mb-4">
        <div className="p-2 border border-black rounded">
           <QRCode 
            value={`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/status/${order.publicToken}`} 
            size={100}
            level="M"
           />
        </div>
        <p className="text-[10px] mt-2 text-center text-gray-500">
          Отсканируйте для проверки статуса
        </p>
      </div>

      {/* Подвал */}
      <div className="text-center text-[10px] mt-8 border-t pt-4">
        <p>Спасибо, что выбрали нас!</p>
        <p>Гарантия на работы 30 дней.</p>
      </div>
    </div>
  );
});

Receipt.displayName = "Receipt";
