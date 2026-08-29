import HotelResults from './HotelResults';

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}>
      <div
        className={`px-4 py-3 rounded-2xl max-w-[85%] md:max-w-[75%] shadow-sm ${
          isUser
            ? 'bg-brand-red-cta text-white rounded-tr-none'
            : 'bg-bg-secondary text-text-primary rounded-tl-none border border-border-main'
        }`}
      >
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
      </div>
      
      {!isUser && message.hotels && message.hotels.length > 0 && (
        <div className="mt-3 w-full max-w-[95%]">
          <HotelResults hotels={message.hotels} searchLocation={message.searchLocation} />
        </div>
      )}
    </div>
  );
}
