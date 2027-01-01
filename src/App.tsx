import { useMemo, useState } from 'react';
import { BeginnerGuideModal } from './components/BeginnerGuideModal';
import { CastingStep } from './components/CastingStep';
import { Header, type ActiveTab } from './components/Header';
import { HexagramLibrary } from './components/HexagramLibrary';
import { HistoryView } from './components/HistoryView';
import { QuestionStep } from './components/QuestionStep';
import { ReadingView } from './components/ReadingView';
import { buildFullReading } from './engine/reading';
import type { CastLine, SavedReading } from './engine/types';
import { useHistory } from './hooks/useHistory';

type DivineStage = 'question' | 'casting' | 'reading';

export function App() {
  const { history, addReading, updateNote, deleteReading, clearHistory } =
    useHistory();

  const [activeTab, setActiveTab] = useState<ActiveTab>('divine');
  const [stage, setStage] = useState<DivineStage>('question');
  const [question, setQuestion] = useState('');
  const [castMode, setCastMode] = useState<'coins' | 'manual'>('coins');
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);

  const currentRecord = useMemo(
    () => history.find((item) => item.id === currentRecordId) ?? null,
    [history, currentRecordId]
  );

  const currentReading = useMemo(() => {
    if (!currentRecord) return null;
    return buildFullReading(currentRecord.lines);
  }, [currentRecord]);

  const handleStartMode = (mode: 'coins' | 'manual') => {
    setCastMode(mode);
    setStage('casting');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteCast = (lines: CastLine[], mode: 'coins' | 'manual') => {
    const saved = addReading({
      question,
      mode,
      lines,
    });
    setCurrentRecordId(saved.id);
    setStage('reading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSavedReading = (record: SavedReading) => {
    setCurrentRecordId(record.id);
    setQuestion(record.question);
    setActiveTab('divine');
    setStage('reading');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNewCasting = () => {
    setQuestion('');
    setCurrentRecordId(null);
    setActiveTab('divine');
    setStage('question');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === 'divine' && stage === 'reading' && !currentRecord) {
      setStage('question');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="paper-texture flex min-h-screen flex-col text-[#1C1917]">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        historyCount={history.length}
        onOpenGuide={() => setGuideOpen(true)}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {activeTab === 'divine' && (
          <>
            {stage === 'question' && (
              <QuestionStep
                question={question}
                onChangeQuestion={setQuestion}
                onStartMode={handleStartMode}
                onOpenGuide={() => setGuideOpen(true)}
              />
            )}

            {stage === 'casting' && (
              <CastingStep
                question={question}
                initialMode={castMode}
                onBack={() => setStage('question')}
                onComplete={handleCompleteCast}
              />
            )}

            {stage === 'reading' && currentRecord && currentReading && (
              <ReadingView
                question={currentRecord.question}
                createdAt={currentRecord.createdAt}
                reading={currentReading}
                note={currentRecord.note}
                onChangeNote={(note) => updateNote(currentRecord.id, note)}
                onNewCasting={handleNewCasting}
                onOpenGuide={() => setGuideOpen(true)}
              />
            )}
          </>
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            onOpenReading={handleOpenSavedReading}
            onDeleteReading={(id) => {
              deleteReading(id);
              if (id === currentRecordId) {
                setCurrentRecordId(null);
                setStage('question');
              }
            }}
            onClearHistory={() => {
              clearHistory();
              setCurrentRecordId(null);
              setStage('question');
            }}
            onStartNew={handleNewCasting}
          />
        )}

        {activeTab === 'library' && <HexagramLibrary />}
      </main>

      <footer className="border-t border-[#E5DDD0] bg-[#F8F5F0]/80 py-6 text-center text-xs text-[#78716C]">
        <div className="mx-auto max-w-5xl px-4 space-y-1">
          <p className="font-classical text-sm text-[#44403C]">
            “Quân tử cư tắc quán kỳ tượng nhi ngoạn kỳ từ, động tắc quán kỳ biến nhi
            ngoạn kỳ chiêm.”
          </p>
          <p>
            Kinh Dịch Nghĩa Lý Học · Ứng dụng học thuật tĩnh 100% client-side · Không
            lưu dữ liệu máy chủ.
          </p>
        </div>
      </footer>

      <BeginnerGuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
      />
    </div>
  );
}

export default App;
