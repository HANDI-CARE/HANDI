import type { Task, TaskType } from '../../domain/Task'
import type { CreateTaskRequest, UpdateTaskRequest } from '../../domain/Task'
import { taskApi } from '../../infrastructure/api/taskApi'

export class TaskService {
  private readonly basePath = '/tasks'
  
  // 싱글톤 인스턴스
  private static instance: TaskService | null = null
  
  // 싱글톤 인스턴스 반환
  public static getInstance(): TaskService {
    if (!TaskService.instance) {
      TaskService.instance = new TaskService()
    }
    return TaskService.instance
  }
  
  // 생성자를 private으로 만들어 외부에서 new로 생성 불가
  private constructor() {}

  /**
   * 오늘 할 일 목록 조회 (TaskType 형태로 반환)
   */
  async getTodayTasksForDashboard(nurseId: string): Promise<TaskType[]> {
    try {
      const response = await taskApi.getTodayTasks(nurseId)
      return response.map(dto => this.mapDtoToTaskType(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Tasks API not available, using mock data')
      
      const mockTasks: any[] = [
        {
          id: '1',
          title: '김할머니 혈압약 복용',
          patient_name: '김할머니',
          time: '09:00',
          type: '복약',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          title: '이할아버지 혈당 체크',
          patient_name: '이할아버지',
          time: '10:00',
          type: '검사',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '3',
          title: '박환자 약물 상담',
          patient_name: '박환자',
          time: '14:00',
          type: '상담',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '4',
          title: '최환자 혈당 체크',
          patient_name: '최환자',
          time: '15:00',
          type: '검사',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '5',
          title: '정환자 혈당 체크',
          patient_name: '정환자',
          time: '16:00',
          type: '검사',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]

      return mockTasks.map(dto => this.mapDtoToTaskType(dto))
    }
  }

  /**
   * 오늘 할 일 목록 조회 (기존 Task 형태로 반환)
   */
  async getTodayTasks(nurseId: string): Promise<Task[]> {
    try {
      const response = await taskApi.getTodayTasks(nurseId)
      return response.map(dto => this.mapDtoToEntity(dto))
    } catch (error) {
      // API가 없는 경우 목업 데이터 반환
      console.warn('Tasks API not available, using mock data')
      
      const mockTasks: any[] = [
        {
          id: '1',
          title: '김할머니 혈압약 복용',
          patient_name: '김할머니',
          time: '09:00',
          type: '복약',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '2',
          title: '이할아버지 혈당 체크',
          patient_name: '이할아버지',
          time: '10:00',
          type: '검사',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: '3',
          title: '박환자 약물 상담',
          patient_name: '박환자',
          time: '14:00',
          type: '상담',
          status: 'pending',
          nurse_id: nurseId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]

      return mockTasks.map(dto => this.mapDtoToEntity(dto))
    }
  }

  /**
   * 할 일 완료 처리
   */
  async completeTask(taskId: string): Promise<Task> {
    try {
      const response = await taskApi.completeTask(taskId)
      return this.mapDtoToEntity(response)
    } catch (error) {
      throw new Error('Failed to complete task')
    }
  }

  /**
   * DTO를 Entity로 변환
   */
  private mapDtoToEntity(dto: any): Task {
    return {
      id: dto.id,
      title: dto.title,
      patientName: dto.patient_name,
      time: dto.time,
      type: dto.type,
      status: dto.status,
      nurseId: dto.nurse_id,
      createdAt: new Date(dto.created_at),
      updatedAt: new Date(dto.updated_at)
    }
  }

  /**
   * DTO를 TaskType으로 변환
   */
  private mapDtoToTaskType(dto: any): TaskType {
    return {
      title: dto.title,
      patientName: dto.patient_name,
      time: dto.time,
      type: dto.type
    }
  }
} 