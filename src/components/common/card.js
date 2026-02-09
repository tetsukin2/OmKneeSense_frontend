export default function Card({ title, children }) {
  return (
    <div className="bg-white rounded-md p-4 shadow-sm border border-gray-200">
      <div className="font-medium mb-2">{title}</div>
      {children}
    </div>
  );
}
