interface SubHeaderProps {
  userName: string;
  date: string;
  title?: string;
}

export default function SubHeader({
  userName,
  date,
  title = "간호사 대시보드",
}: SubHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
        <p className="text-lg text-gray-600">{userName}님, 안녕하세요</p>
      </div>
      <div className="text-right">
        <p className="text-lg text-gray-700 font-medium">{date}</p>
      </div>
    </div>
  );
}
