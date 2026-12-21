import { useState, useEffect } from "react";
import personsService from "./services/persons";
import Notification from "./components/Notification";
import Filter from "./components/Filter";
import Persons from "./components/Persons";
import PersonForm from "./components/Personform";

const App = () => {
  const [persons, setPersons] = useState([]);
  const [newName, setNewName] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [filter, setFilter] = useState("");
  const [notification, setNotification] = useState(null);

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase()),
  );

  const showError = (error) => {
    const message = error.response?.data?.error || "Could not reach the server";
    setNotification({ message, success: false });
  };

  useEffect(() => {
    personsService
      .getAll()
      .then((initialPersons) => {
        setPersons(initialPersons);
      })
      .catch(showError);
  }, []);

  useEffect(() => {
    if (notification === null) {
      return;
    }

    const timer = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => clearTimeout(timer);
  }, [notification]);

  const handleNameChange = (e) => {
    setNewName(e.target.value);
  };

  const clearForm = () => {
    setNewName("");
    setNewNumber("");
  };

  const addPerson = (e) => {
    e.preventDefault();
    const personObject = {
      name: newName.trim(),
      number: newNumber,
    };
    const oldPerson = persons.find((person) => person.name === personObject.name);

    if (oldPerson) {
      const replace = window.confirm(
        `${oldPerson.name} is already in the phonebook, replace old number with a new one?`,
      );
      if (!replace) {
        return;
      }

      personsService
        .update(oldPerson.id, personObject)
        .then((updatedPerson) => {
          setPersons(
            persons.map((person) =>
              person.id === updatedPerson.id ? updatedPerson : person,
            ),
          );
          clearForm();
          setNotification({
            message: `Updated ${updatedPerson.name}'s number to ${updatedPerson.number}`,
            success: true,
          });
        })
        .catch(showError);
    } else {
      personsService
        .create(personObject)
        .then((returnedPerson) => {
          setPersons(persons.concat(returnedPerson));
          clearForm();
          setNotification({ message: `Added ${returnedPerson.name}`, success: true });
        })
        .catch(showError);
    }
  };

  const removePerson = (id, name) => {
    if (window.confirm(`Delete ${name}?`)) {
      personsService
        .remove(id)
        .then(() => {
          setPersons(persons.filter((person) => person.id !== id));
        })
        .catch(showError);
    }
  };

  const handleNumberChange = (e) => {
    setNewNumber(e.target.value);
  };

  const handleFilterChange = (e) => {
    setFilter(e.target.value);
  };

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification notification={notification} />
      <Filter value={filter} onChange={handleFilterChange} />
      <h3>add a new</h3>
      <PersonForm
        onSubmit={addPerson}
        nameValue={newName}
        handleNameChange={handleNameChange}
        numberValue={newNumber}
        handleNumberChange={handleNumberChange}
      />
      <h2>Numbers</h2>
      {personsToShow.map((person) => (
        <Persons key={person.id} person={person} removePerson={removePerson} />
      ))}
    </div>
  );
};

export default App;
