import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import api from '../services/api';
import DeckDetails from '../components/decks/DeckDetails';
import authReducer from '../store/slices/authSlice';
import deckReducer from '../store/slices/deckSlice';
import languageReducer from '../store/slices/languageSlice';
import studyReducer from '../store/slices/studySlice';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

jest.mock('../services/api');

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      auth: authReducer,
      decks: deckReducer,
      languages: languageReducer,
      study: studyReducer,
    },
    preloadedState: initialState,
  });
};

const renderWithRouter = (ui, { store = createMockStore(), route = '/decks/1', path = '/decks/:id' } = {}) => {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('Flashcard Deletion in DeckDetails', () => {
  const mockCards = [
    { id: 101, question: 'What is Java?', answer: 'Programming language' },
    { id: 102, question: 'What is Python?', answer: 'Interpreted language' },
  ];

  const mockDeck = {
    id: 1,
    title: 'Programming Basics',
    description: 'Learn code basics',
    isPublic: true,
    flashcards: mockCards,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    api.get.mockImplementation((url) => {
      if (url === '/decks/1') return Promise.resolve({ data: mockDeck });
      return Promise.resolve({ data: [] });
    });
  });

  test('renders Delete button for each flashcard and shows count', async () => {
    renderWithRouter(<DeckDetails />, {
      store: createMockStore({ auth: { user: { userId: 1 } } }),
    });

    await waitFor(() => expect(screen.getByText(/Current Flashcards \(2\)/i)).toBeInTheDocument());

    const deleteButtons = screen.getAllByRole('button', { name: /Delete/i });
    // In action row there is "🗑 Delete Deck", and 2 flashcard "🗑 Delete" buttons = 3
    expect(deleteButtons.length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('What is Java?')).toBeInTheDocument();
    expect(screen.getByText('What is Python?')).toBeInTheDocument();
  });

  test('opens confirmation dialog with Cancel and Delete buttons when clicking Delete on flashcard', async () => {
    renderWithRouter(<DeckDetails />, {
      store: createMockStore({ auth: { user: { userId: 1 } } }),
    });

    await waitFor(() => expect(screen.getByText('What is Java?')).toBeInTheDocument());

    const deleteCardButtons = screen.getAllByTitle('Delete Flashcard');
    fireEvent.click(deleteCardButtons[0]);

    // Check confirmation modal
    expect(await screen.findByText('Delete this flashcard?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^cancel$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();

    // Clicking cancel closes dialog without calling API
    fireEvent.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => expect(screen.queryByText('Delete this flashcard?')).not.toBeInTheDocument());
    expect(api.delete).not.toHaveBeenCalled();
    expect(screen.getByText('What is Java?')).toBeInTheDocument();
  });

  test('successfully deletes flashcard via API and updates list and count', async () => {
    api.delete.mockResolvedValue({ data: 'Flashcard deleted successfully' });

    renderWithRouter(<DeckDetails />, {
      store: createMockStore({ auth: { user: { userId: 1 } } }),
    });

    await waitFor(() => expect(screen.getByText(/Current Flashcards \(2\)/i)).toBeInTheDocument());

    const deleteCardButtons = screen.getAllByTitle('Delete Flashcard');
    fireEvent.click(deleteCardButtons[0]);

    const modalDeleteBtn = await screen.findByRole('button', { name: /^delete$/i });
    fireEvent.click(modalDeleteBtn);

    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/decks/cards/101'));

    // Verify first card is removed and second card remains
    await waitFor(() => expect(screen.queryByText('What is Java?')).not.toBeInTheDocument());
    expect(screen.getByText('What is Python?')).toBeInTheDocument();

    // Verify count updated from 2 to 1
    expect(screen.getByText(/Current Flashcards \(1\)/i)).toBeInTheDocument();
  });

  test('handles API deletion failure by keeping flashcard and showing error', async () => {
    api.delete.mockRejectedValue({ response: { data: { message: 'Failed to delete card from database' } } });

    renderWithRouter(<DeckDetails />, {
      store: createMockStore({ auth: { user: { userId: 1 } } }),
    });

    await waitFor(() => expect(screen.getByText('What is Java?')).toBeInTheDocument());

    const deleteCardButtons = screen.getAllByTitle('Delete Flashcard');
    fireEvent.click(deleteCardButtons[0]);

    const modalDeleteBtn = await screen.findByRole('button', { name: /^delete$/i });
    fireEvent.click(modalDeleteBtn);

    await waitFor(() => expect(screen.getByText(/Failed to delete card from database/i)).toBeInTheDocument());
    // Card remains visible
    expect(screen.getByText('What is Java?')).toBeInTheDocument();
  });

  test('supports window.confirm mock if used by automated test runner', async () => {
    window.confirm = jest.fn(() => true);
    api.delete.mockResolvedValue({ data: 'Flashcard deleted successfully' });

    renderWithRouter(<DeckDetails />, {
      store: createMockStore({ auth: { user: { userId: 1 } } }),
    });

    await waitFor(() => expect(screen.getByText('What is Java?')).toBeInTheDocument());

    const deleteCardButtons = screen.getAllByTitle('Delete Flashcard');
    fireEvent.click(deleteCardButtons[0]);

    expect(window.confirm).toHaveBeenCalledWith('Delete this flashcard?');
    await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/decks/cards/101'));
    await waitFor(() => expect(screen.queryByText('What is Java?')).not.toBeInTheDocument());
  });
});
