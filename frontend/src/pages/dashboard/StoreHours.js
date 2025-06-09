/**
 * Composant pour la gestion des horaires d'ouverture
 * Permet deux créneaux horaires par jour (matin et après-midi)
 * et la sélection des jours où la boutique est ouverte
 */
import React from 'react';

const StoreHours = ({ businessHours, onChange }) => {
  // Définir les noms des jours en français
  const dayNames = {
    monday: 'Lundi',
    tuesday: 'Mardi',
    wednesday: 'Mercredi',
    thursday: 'Jeudi',
    friday: 'Vendredi',
    saturday: 'Samedi',
    sunday: 'Dimanche'
  };

  // Gérer le changement d'état pour un jour (ouvert/fermé)
  const handleDayToggle = (day, isChecked) => {
    const updatedHours = {
      ...businessHours,
      [day]: {
        ...businessHours[day],
        isOpen: isChecked
      }
    };
    onChange(updatedHours);
  };

  // Gérer le changement d'horaire pour un jour et un créneau spécifique
  const handleTimeChange = (day, field, value) => {
    const updatedHours = {
      ...businessHours,
      [day]: {
        ...businessHours[day],
        [field]: value
      }
    };
    onChange(updatedHours);
  };

  return (
    <div className="mb-6">
      <h3 className="text-gray-700 text-sm font-bold mb-3">Horaires d'ouverture</h3>
      <div className="grid grid-cols-1 gap-4">
        {Object.entries(businessHours).map(([day, hours]) => (
          <div key={day} className="border border-gray-200 p-3 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id={`isOpen-${day}`}
                  checked={hours.isOpen || false}
                  onChange={(e) => handleDayToggle(day, e.target.checked)}
                  className="w-4 h-4 text-blue-600 mr-2"
                />
                <label htmlFor={`isOpen-${day}`} className="font-medium text-gray-700">{dayNames[day]}</label>
              </div>
            </div>
            
            {hours.isOpen && (
              <div className="pl-6">
                <div className="mb-3">
                  <label className="block text-sm font-medium text-gray-600 mb-1">Matin</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Ouverture</label>
                      <input
                        type="time"
                        value={hours.openMorning || ''}
                        onChange={(e) => handleTimeChange(day, 'openMorning', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Fermeture</label>
                      <input
                        type="time"
                        value={hours.closeMorning || ''}
                        onChange={(e) => handleTimeChange(day, 'closeMorning', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                      />
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Après-midi</label>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Ouverture</label>
                      <input
                        type="time"
                        value={hours.openAfternoon || ''}
                        onChange={(e) => handleTimeChange(day, 'openAfternoon', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">Fermeture</label>
                      <input
                        type="time"
                        value={hours.closeAfternoon || ''}
                        onChange={(e) => handleTimeChange(day, 'closeAfternoon', e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
        <p className="text-sm text-gray-500 mt-2">Cochez les jours où votre boutique est ouverte et définissez les horaires pour chaque créneau</p>
      </div>
    </div>
  );
};

export default StoreHours;
