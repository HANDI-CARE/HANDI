import pika
import json
import logging
from fastapi import APIRouter, HTTPException, BackgroundTasks
from typing import Dict, Any
import threading
import time

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/rabbitmq")

class RabbitMQConfig:
    def __init__(self):
        self.host = "localhost"
        self.port = 5672
        self.username = "user"
        self.password = "pass"
        self.exchange_name = "handi.exchange"
        self.queue_name = "handi.queue"
        self.routing_key = "handi.key"

class RabbitMQConsumer:
    def __init__(self, config: RabbitMQConfig):
        self.config = config
        self.connection = None
        self.channel = None
        self.consumed_messages = []
        self.is_consuming = False
        
    def connect(self):
        try:
            credentials = pika.PlainCredentials(
                self.config.username, 
                self.config.password
            )
            parameters = pika.ConnectionParameters(
                host=self.config.host,
                port=self.config.port,
                credentials=credentials
            )
            self.connection = pika.BlockingConnection(parameters)
            self.channel = self.connection.channel()
            
            # Exchange 선언
            self.channel.exchange_declare(
                exchange=self.config.exchange_name,
                exchange_type='direct',
                durable=True
            )
            
            # Queue 선언 및 바인딩 (단일 큐)
            self.channel.queue_declare(queue=self.config.queue_name, durable=True)
            self.channel.queue_bind(
                exchange=self.config.exchange_name,
                queue=self.config.queue_name,
                routing_key=self.config.routing_key
            )
            
            logger.info("RabbitMQ connection established successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to connect to RabbitMQ: {str(e)}")
            return False
    
    def disconnect(self):
        if self.connection and not self.connection.is_closed:
            self.connection.close()
            logger.info("RabbitMQ connection closed")
    
    def message_callback(self, ch, method, properties, body):
        try:
            message = body.decode('utf-8')
            current_time = time.strftime("%Y-%m-%d %H:%M:%S")
            
            # JSON 파싱하여 타입 확인
            try:
                message_data = json.loads(message)
                message_type = message_data.get("type", "unknown")
                data = message_data.get("data", {})
                
                # 타입별 로깅
                if message_type == "drug-summary":
                    print(f"\n[{current_time}] 💊 DRUG SUMMARY REQUEST RECEIVED:")
                    print(f"  Routing Key: {method.routing_key}")
                    print(f"  Type: {message_type}")
                    print(f"  Data: {json.dumps(data, ensure_ascii=False, indent=2)}")
                    logger.info(f"Drug summary request received: {data}")
                elif message_type == "video-summary":
                    print(f"\n[{current_time}] 🎥 VIDEO SUMMARY REQUEST RECEIVED:")
                    print(f"  Routing Key: {method.routing_key}")
                    print(f"  Type: {message_type}")
                    print(f"  Data: {json.dumps(data, ensure_ascii=False, indent=2)}")
                    logger.info(f"Video summary request received: {data}")
                else:
                    print(f"\n[{current_time}] ❓ UNKNOWN MESSAGE TYPE RECEIVED:")
                    print(f"  Routing Key: {method.routing_key}")
                    print(f"  Type: {message_type}")
                    print(f"  Content: {message}")
                    logger.warning(f"Unknown message type received: {message_type}")
                    
            except json.JSONDecodeError:
                # JSON 파싱 실패시 기존 방식으로 출력
                print(f"\n[{current_time}] 📨 HANDI QUEUE MESSAGE RECEIVED (Non-JSON):")
                print(f"  Routing Key: {method.routing_key}")
                print(f"  Content: {message}")
                logger.warning(f"Non-JSON message received: {message}")
            
            print(f"  Delivery Tag: {method.delivery_tag}")
            print("-" * 60)
            
            # 메시지를 저장
            self.consumed_messages.append({
                "timestamp": time.time(),
                "message": message,
                "routing_key": method.routing_key,
                "delivery_tag": method.delivery_tag,
                "processed_at": current_time
            })
            
            # 메시지 처리 로직
            print(f"✅ Processing message completed - Message removed from queue")
            
            # 메시지 확인 (큐에서 삭제)
            ch.basic_ack(delivery_tag=method.delivery_tag)
            
        except Exception as e:
            print(f"❌ Error processing message: {str(e)}")
            logger.error(f"Error processing message: {str(e)}")
            ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
    
    
    def start_consuming(self):
        if not self.connect():
            raise Exception("Failed to connect to RabbitMQ")
        
        try:
            # Consumer 설정
            self.channel.basic_qos(prefetch_count=1)
            
            self.channel.basic_consume(
                queue=self.config.queue_name,
                on_message_callback=self.message_callback
            )
            
            self.is_consuming = True
            logger.info("Started consuming messages from RabbitMQ")
            
            # 논블로킹 방식으로 메시지 소비
            while self.is_consuming:
                self.connection.process_data_events(time_limit=1)
                
        except Exception as e:
            logger.error(f"Error during message consumption: {str(e)}")
            self.is_consuming = False
        finally:
            self.disconnect()
    
    def stop_consuming(self):
        self.is_consuming = False
        if self.channel:
            self.channel.stop_consuming()

# 전역 consumer 인스턴스
config = RabbitMQConfig()
consumer = RabbitMQConsumer(config)
consumer_thread = None

@router.post("/start-consuming")
async def start_consuming(background_tasks: BackgroundTasks):
    global consumer_thread
    
    if consumer_thread and consumer_thread.is_alive():
        raise HTTPException(status_code=400, detail="Consumer is already running")
    
    def run_consumer():
        try:
            consumer.start_consuming()
        except Exception as e:
            logger.error(f"Consumer thread error: {str(e)}")
    
    consumer_thread = threading.Thread(target=run_consumer, daemon=True)
    consumer_thread.start()
    
    return {"message": "Started consuming messages from RabbitMQ queues"}

@router.post("/stop-consuming")
async def stop_consuming():
    global consumer_thread
    
    if not consumer_thread or not consumer_thread.is_alive():
        raise HTTPException(status_code=400, detail="Consumer is not running")
    
    consumer.stop_consuming()
    
    # 스레드가 종료될 때까지 잠시 대기
    consumer_thread.join(timeout=5)
    
    return {"message": "Stopped consuming messages from RabbitMQ queues"}

@router.get("/status")
async def get_status():
    global consumer_thread
    
    is_running = consumer_thread and consumer_thread.is_alive() and consumer.is_consuming
    
    return {
        "is_consuming": is_running,
        "consumed_messages": {
            "total_count": len(consumer.consumed_messages)
        },
        "connection_status": "connected" if consumer.connection and not consumer.connection.is_closed else "disconnected"
    }

@router.get("/messages")
async def get_consumed_messages():
    return {
        "messages": consumer.consumed_messages
    }

@router.delete("/messages")
async def clear_consumed_messages():
    consumer.consumed_messages.clear()
    return {"message": "Consumed messages cleared"}

@router.post("/test-connection")
async def test_connection():
    test_consumer = RabbitMQConsumer(config)
    
    if test_consumer.connect():
        test_consumer.disconnect()
        return {"message": "RabbitMQ connection test successful"}
    else:
        raise HTTPException(status_code=500, detail="Failed to connect to RabbitMQ")