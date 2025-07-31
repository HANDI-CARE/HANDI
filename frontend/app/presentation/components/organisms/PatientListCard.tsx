import { useState } from 'react';
import { Card } from '../atoms/Card';
import Modal from '../atoms/Modal';
import PatientOverviewItem from '../molecules/PatientOverviewItem';
import type { PatientData } from '../../../features/patient/domain/Patient';

export default function PatientListCard({ patients }: { patients: PatientData[] }) {
  const [selectedPatient, setSelectedPatient] = useState<PatientData | null>(null);
  const [open, setOpen] = useState(false);

  const handleStatusClick = (patient: PatientData) => {
    setSelectedPatient(patient);
    setOpen(true);
  };

  const handleViewAllClick = () => {
    window.location.href = '/nurse/patients';
  };

  return (
    <Card
      title={<span className="text-xl font-semibold">환자 리스트</span>}
      extra={
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            handleViewAllClick();
          }}
          className="text-blue-600 hover:text-blue-800 text-sm hover:underline"
        >
          전체보기 →
        </a>
      }
      className="h-full shadow-lg"
      styles={{ body: { padding: '24px' } }}
    >
      <div className="flex flex-col gap-4 max-h-[392px] overflow-y-auto">
        {patients.map((patient) => (
          <PatientOverviewItem
            key={patient.id}
            patientId={patient.id}
            name={patient.name}
            age={patient.age}
            diagnosis={patient.diagnosis}
            lastVisit={patient.lastVisit}
            status={patient.status}
            onStatusClick={() => handleStatusClick(patient)}
          />
        ))}
      </div>
      
      <Modal open={open} onCancel={() => setOpen(false)} footer={null}>
        <div className="text-base font-semibold mb-2">참고사항</div>
        <div className="text-gray-700">{selectedPatient?.note}</div>
      </Modal>
    </Card>
  );
}
