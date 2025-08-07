import { Card } from '../atoms/Card'
import { Spin } from 'antd'
import RegisteredPatientItem from '../molecules/RegisteredPatientItem'
import type { PatientList } from '../../../features/patient/domain/Patient'

export default function RegisteredPatientsCard({ patients, isLoading = false }: { patients: PatientList[], isLoading?: boolean }) {
  return (
    <Card
      title={<span className="text-xl font-semibold">등록된 환자</span>}
      extra={
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            window.location.href = '/guardian/patients';
          }}
          className="text-blue-600 hover:text-blue-800 text-sm hover:underline"
        >
          전체보기 →
        </a>
      }
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      {isLoading ? (
        <div className="text-center py-8">
          <Spin size="large" />
          <p className="mt-4 text-gray-500">데이터를 불러오는 중...</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-h-[392px] overflow-y-auto">
          {patients.map((patient) => (
            <RegisteredPatientItem key={patient.senior.id} {...patient} />
          ))}
        </div>
      )}
    </Card>
  );
} 