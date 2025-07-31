import { Card } from '../atoms/Card'
import TaskItem from '../molecules/TaskItem'
import type { TaskType } from '../../../features/task/domain/Task'

export default function TodayWorkListCard({ tasks }: { tasks: TaskType[] }) {
  return (
    <Card
      title={<span className="text-xl font-semibold">오늘 할 일</span>}
      extra={<span className="text-gray-500 text-sm">{tasks.length}개 항목</span>}
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      <div className="flex flex-col gap-4 max-h-[392px] overflow-y-auto">
        {tasks.map((task, index) => (
          <TaskItem
            key={index}
            title={task.title}
            patientName={task.patientName}
            time={task.time}
            type={task.type}
            onComplete={() => console.log('Task completed:', task.title)}
          />
        ))}
      </div>
    </Card>
  );
}
