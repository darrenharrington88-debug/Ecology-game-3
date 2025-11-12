import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { Leaf, PawPrint, Bug, Trees } from 'lucide-react';
import Confetti from 'react-confetti';

const shuffleArray = (array) => array.sort(() => Math.random() - 0.5);

const rounds = [
  {
    round: 1,
    pointsPerQuestion: 10,
    questions: [
      {
        question: 'Which of the following best describes a predator-prey relationship?',
        options: shuffleArray([
          'Both species benefit equally',
          'One organism hunts another for food',
          'Both organisms are harmed',
          'One organism benefits, the other is unaffected'
        ]),
        correct: 'One organism hunts another for food',
        image: 'https://cdn.pixabay.com/photo/2018/03/19/18/05/lion-3247367_1280.jpg'
      },
      {
        question: 'What is mutualism?',
        options: shuffleArray([
          'A relationship where both organisms benefit',
          'A relationship where one is harmed',
          'A relationship where one benefits and the other is unaffected',
          'Organisms competing for the same resource'
        ]),
        correct: 'A relationship where both organisms benefit',
        image: 'https://cdn.pixabay.com/photo/2016/05/23/22/16/bee-1417692_1280.jpg'
      }
    ]
  }
  // Add rounds 2 and 3 similarly...
];

export default function EcologyGame() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const savedLeaderboard = JSON.parse(localStorage.getItem('leaderboard')) || [];
    setLeaderboard(savedLeaderboard);
  }, []);

  const saveLeaderboard = (newLeaderboard) => {
    localStorage.setItem('leaderboard', JSON.stringify(newLeaderboard));
  };

  const correctSound = new Audio('https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg');
  const incorrectSound = new Audio('https://actions.google.com/sounds/v1/cartoon/boing.ogg');

  const handleAnswer = (answer) => {
    const currentQuestion = rounds[roundIndex].questions[current];
    const isCorrect = answer === currentQuestion.correct;
    if (isCorrect) {
      if (!muted) correctSound.play();
      setScore(score + rounds[roundIndex].pointsPerQuestion);
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2000);
    } else {
      if (!muted) incorrectSound.play();
    }
    setTimeout(() => nextQuestion(), 2000);
  };

  const nextQuestion = () => {
    const next = current + 1;
    if (next < rounds[roundIndex].questions.length) {
      setCurrent(next);
    } else {
      if (roundIndex < rounds.length - 1) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
        setRoundIndex(roundIndex + 1);
        setCurrent(0);
      } else {
        setShowScore(true);
        const newEntry = { name: playerName || 'Anonymous', score };
        const updated = [...leaderboard, newEntry].sort((a, b) => b.score - a.score).slice(0, 10);
        setLeaderboard(updated);
        saveLeaderboard(updated);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
      }
    }
  };

  const restartGame = () => {
    setRoundIndex(0);
    setCurrent(0);
    setScore(0);
    setShowScore(false);
  };

  const currentRound = rounds[roundIndex];
  const currentQuestion = currentRound.questions[current];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-200 to-blue-200 p-6 relative">
      {showConfetti && <Confetti numberOfPieces={200} recycle={false} />}
      <div className="absolute top-4 right-4">
        <Button onClick={() => setMuted(!muted)} className="bg-yellow-400 hover:bg-yellow-500">{muted ? 'Unmute 🔊' : 'Mute 🔇'}</Button>
      </div>

      <motion.h1 className="text-4xl font-bold mb-6 text-green-800 flex items-center gap-2" initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }}>
        <Leaf className="text-green-600" /> Ecology Challenge!
      </motion.h1>

      {!playerName ? (
        <div className="text-center bg-white p-6 rounded-2xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4 text-green-800">Enter Your Name to Start</h2>
          <input type="text" placeholder="Your Name" className="border rounded-xl p-2 mb-4 text-center" value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
          <Button onClick={() => setPlayerName(playerName || 'Anonymous')} className="bg-green-600 hover:bg-green-700">Start Game</Button>
        </div>
      ) : showScore ? (
        <div className="text-center bg-white p-6 rounded-2xl shadow-xl">
          <h2 className="text-2xl font-bold mb-4 text-green-700">Game Over!</h2>
          <p className="text-lg mb-4">{playerName}, your final score is {score} points!</p>
          <Button onClick={restartGame} className="bg-green-600 hover:bg-green-700">Play Again</Button>
          <h3 className="text-xl font-bold mt-4 mb-2 text-green-800">Leaderboard 🏆</h3>
          <ul>
            {leaderboard.map((entry, i) => (
              <li key={i} className="text-lg mb-1">{i + 1}. {entry.name}: {entry.score}</li>
            ))}
          </ul>
        </div>
      ) : (
        <Card className="w-full max-w-xl shadow-2xl rounded-2xl overflow-hidden">
          <CardContent className="p-6 bg-white">
            <img src={currentQuestion.image} alt="Question visual" className="w-full h-60 object-cover rounded-xl mb-4" />
            <h2 className="text-2xl font-semibold mb-4 text-green-800">{currentQuestion.question}</h2>
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, i) => (
                <Button key={i} onClick={() => handleAnswer(opt)} className="bg-blue-500 hover:bg-blue-600 text-white rounded-xl py-2">
                  {opt}
                </Button>
              ))}
            </div>
            <p className="text-sm text-gray-500 mt-4">Round {currentRound.round} | Question {current + 1} of {currentRound.questions.length}</p>
            <p className="text-sm text-green-700 mt-1">Score: {score}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-4 mt-6 text-green-700">
        <PawPrint />
        <Bug />
        <Trees />
      </div>
    </div>
  );
}