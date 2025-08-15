/*
 * 25.08.02 kykint
 * https://github.com/livekit/components-js 의 컴포넌트를 기반으로 제작함
 */

import {
  GridLayout,
  ParticipantTile,
  RoomAudioRenderer,
  RoomName,
  TrackRefContext,
  useRoomContext,
  useTracks,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Button, Card, ConfigProvider, Form, Typography } from "antd";
import {
  ConnectionState as LiveKitConnectionState,
  RoomEvent,
  Track,
} from "livekit-client";
import { useCallback } from "react";
import { useParams } from "react-router";
import { AppLayout } from "~/presentation/components/templates/AppLayout";
import { useUserStore } from "~/presentation/stores/userStore";
import { useVideoCallStore } from "~/presentation/stores/videoCallStore";
import {
  DEFAULT_LIVEKIT_URL,
  VIDEO_CALL_SERVER_URL,
} from "~/shared/constants/url";
import { CustomControlBar } from "./components/CustomControlBar";

const { Title, Text } = Typography;

const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL ?? DEFAULT_LIVEKIT_URL;

export default function VideoCall() {
  const room = useRoomContext();

  const { user } = useUserStore();
  const { roomName } = useParams<{ roomName?: string }>();

  if (roomName === undefined) {
    throw new Error("Room name is required");
  }

  const videoCallState = useVideoCallStore();

  const joinRoom = useCallback(async () => {
    try {
      if (user?.name === undefined) {
        window.alert("User name is required");
        throw new Error("User name is required");
      }
      const token = await getToken(roomName, user?.name);
      videoCallState.setToken(token);
      videoCallState.setConnectionState(LiveKitConnectionState.Connecting);
      room.on(RoomEvent.Disconnected, () => {
        videoCallState.setConnectionState(LiveKitConnectionState.Disconnected);
      });
      await room.connect(LIVEKIT_URL, token);
      videoCallState.setConnectionState(LiveKitConnectionState.Connected);
      await startRecording(roomName);
    } catch (error) {
      console.log(
        "There was an error connecting to the room:",
        (error as Error).message
      );
      room.removeAllListeners();
      await room.disconnect(true);
      videoCallState.setConnectionState(LiveKitConnectionState.Disconnected);
    }
  }, [room]);

  const getToken = useCallback(
    async (roomName: string, participantName: string) => {
      const response = await fetch(VIDEO_CALL_SERVER_URL + "/token", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roomName: roomName,
          participantName: participantName,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Failed to get token: ${error.errorMessage}`);
      }

      const data = await response.json();
      return data.result.token;
    },
    []
  );

  const startRecording = useCallback(async (roomName: string) => {
    await fetch(VIDEO_CALL_SERVER_URL + "/start", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        roomName: roomName,
      }),
    });
  }, []);

  return (
    <AppLayout>
      <ConfigProvider>
        {videoCallState.connectionState === LiveKitConnectionState.Connected ? (
          <div data-lk-theme="default">
            <Title level={3}>
              <RoomName />
            </Title>
            <RoomAudioRenderer />
            <Stage />
            <CustomControlBar variation="minimal" />
          </div>
        ) : (
          <Card title="비디오 룸 참가" className="w-full">
            <Form
              layout="vertical"
              onFinish={joinRoom}
              initialValues={{
                participantName: user?.name,
                roomName: roomName,
              }}
            >
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  disabled={!roomName}
                >
                  참가하기
                </Button>
              </Form.Item>
            </Form>
          </Card>
        )}
      </ConfigProvider>
    </AppLayout>
  );
}

function Stage() {
  const cameraTracks = useTracks([Track.Source.Camera]);
  const screenShareTrackRef = useTracks([Track.Source.ScreenShare])[0];

  return (
    <>
      {screenShareTrackRef && (
        <ParticipantTile trackRef={screenShareTrackRef} />
      )}
      <GridLayout tracks={cameraTracks}>
        <TrackRefContext.Consumer>
          {(trackRef) => <ParticipantTile trackRef={trackRef} />}
        </TrackRefContext.Consumer>
      </GridLayout>
    </>
  );
}
