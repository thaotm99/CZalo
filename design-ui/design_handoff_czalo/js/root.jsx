// Root.jsx — design canvas with iOS + Android frames + Tweaks

function Root() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [s] = useStore();

  // Stop wheel events from bubbling to the DesignCanvas viewport so the
  // inner phone screens can scroll natively. Without this, the canvas's
  // wheel listener preventDefaults the whole event and inner overflow:auto
  // never gets to scroll.
  const stopWheel = (e) => e.stopPropagation();

  return (
    <>
      <DesignCanvas>
        <DCSection id="prototype" title="CZalo · Prototype" subtitle="Tài xế xe ghép · Canh cuốc qua Zalo. State đồng bộ giữa 2 thiết bị. Cuộn chuột bên trong điện thoại để xem hết.">
          <DCArtboard id="ios" label="iOS · iPhone 15 Pro" width={402} height={874}>
            <div onWheelCapture={stopWheel} style={{ width: '100%', height: '100%' }}>
              <IOSDevice width={402} height={874}>
                <PhoneApp
                  accent={t.accent}
                  voiceStyle={t.voiceStyle}
                  noticeStyle={t.noticeStyle}
                  setVoiceStyle={(v) => setTweak('voiceStyle', v)}
                  setNoticeStyle={(v) => setTweak('noticeStyle', v)}/>
              </IOSDevice>
            </div>
          </DCArtboard>

          {t.showBothFrames && (
            <DCArtboard id="android" label="Android · Pixel 8" width={412} height={892}>
              <div onWheelCapture={stopWheel} style={{ width: '100%', height: '100%' }}>
                <AndroidDevice width={412} height={892}>
                  <PhoneApp
                    accent={t.accent}
                    voiceStyle={t.voiceStyle}
                    noticeStyle={t.noticeStyle}
                    setVoiceStyle={(v) => setTweak('voiceStyle', v)}
                    setNoticeStyle={(v) => setTweak('noticeStyle', v)}/>
                </AndroidDevice>
              </div>
            </DCArtboard>
          )}
        </DCSection>
      </DesignCanvas>

      <TweaksPanel>
        <TweakSection label="Thương hiệu"/>
        <TweakColor label="Màu chủ đạo" value={t.accent}
          options={['#2F80FF', '#00B894', '#F2994A', '#7A5AE0', '#E84393']}
          onChange={(v) => setTweak('accent', v)}/>

        <TweakSection label="Thông báo"/>
        <TweakRadio label="Kiểu hiển thị" value={t.noticeStyle}
          options={[
            { value: 'top', label: 'Trên' },
            { value: 'center', label: 'Giữa' },
            { value: 'bottom', label: 'Dưới' },
          ]}
          onChange={(v) => setTweak('noticeStyle', v)}/>
        <TweakRadio label="Voice indicator" value={t.voiceStyle}
          options={[
            { value: 'waveform', label: 'Sóng' },
            { value: 'pulse', label: 'Chấm' },
            { value: 'speaker', label: 'Loa' },
          ]}
          onChange={(v) => setTweak('voiceStyle', v)}/>

        <TweakSection label="Mô phỏng"/>
        <TweakButton label="Bắn 1 tin nhắn ngẫu nhiên" onClick={() => CZ.simulateRandom()}/>
        <TweakButton label="Bắn 3 tin liên tiếp" onClick={() => {
          CZ.simulateRandom();
          setTimeout(() => CZ.simulateRandom(), 800);
          setTimeout(() => CZ.simulateRandom(), 1600);
        }}/>
        <TweakButton label="Reset prototype" onClick={() => CZ.reset()}/>

        <TweakSection label="Khung"/>
        <TweakToggle label="Hiển thị cả iOS + Android" value={t.showBothFrames}
          onChange={(v) => setTweak('showBothFrames', v)}/>
      </TweaksPanel>
    </>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Root/>);
